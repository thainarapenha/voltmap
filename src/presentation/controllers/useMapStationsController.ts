import { useCallback, useEffect, useRef, useState } from "react"

import type { Station } from "@/domain/entities/station"
import type { StationBounds } from "@/domain/repositories/IStationRepository"
import {
  getApiErrorReason,
  isRecoverableApiError,
} from "@/infrastructure/api/client"
import { mergeStations } from "@/utils/stations"

import { dependencies } from "./composition"

export type MapBounds = StationBounds

const MAX_RETRIES = 3
const TOTAL_ATTEMPTS = MAX_RETRIES + 1
const RETRY_BASE_DELAY_MS = 1000
const RETRY_MAX_DELAY_MS = 8000

type PendingRequest = {
  bounds: MapBounds
  boundsKey: string
  requestId: number
}

export const useMapStationsController = (isOnline: boolean) => {
  const requestId = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastRequestedBounds = useRef<string | null>(null)
  const scheduledBounds = useRef<string | null>(null)
  const pendingRequestRef = useRef<PendingRequest | null>(null)
  const retryCountRef = useRef(0)
  const isOnlineRef = useRef(isOnline)
  const retriesSuspendedRef = useRef(false)
  const [stations, setStations] = useState<Station[]>([])
  const [hasApiError, setHasApiError] = useState(false)
  const [hasDefinitiveApiFailure, setHasDefinitiveApiFailure] = useState(false)

  const clearDebounce = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
  }, [])

  const clearRetryTimer = useCallback(() => {
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
  }, [])

  const executeRequest = useCallback(
    async (pendingRequest: PendingRequest) => {
      if (
        !isOnlineRef.current ||
        pendingRequest.requestId !== requestId.current
      ) {
        return
      }

      const controller = new AbortController()
      abortControllerRef.current = controller
      const attemptNumber = retryCountRef.current + 1

      if (attemptNumber === 1) {
        console.log("[Stations] Loading started")
      }
      console.log(`[Stations] Attempt ${attemptNumber}/${TOTAL_ATTEMPTS}`)

      try {
        const result = await dependencies.findStationsByBounds.execute(
          pendingRequest.bounds,
          controller.signal
        )

        if (
          controller.signal.aborted ||
          pendingRequest.requestId !== requestId.current
        ) {
          return
        }

        setStations((currentStations) =>
          mergeStations(currentStations, result)
        )
        setHasApiError(false)
        setHasDefinitiveApiFailure(false)
        lastRequestedBounds.current = pendingRequest.boundsKey
        pendingRequestRef.current = null
        scheduledBounds.current = null
        retryCountRef.current = 0
        console.log(`[Stations] Load succeeded: ${result.length} stations`)
      } catch (error) {
        if (
          !controller.signal.aborted &&
          pendingRequest.requestId === requestId.current
        ) {
          const recoverable = isRecoverableApiError(error)
          const reason = getApiErrorReason(error)

          setHasApiError(true)
          console.error(`[Stations] Request failed: ${reason}`)

          if (recoverable && retryCountRef.current < MAX_RETRIES) {
            retryCountRef.current += 1
            const nextAttempt = retryCountRef.current + 1
            const delay = Math.min(
              RETRY_BASE_DELAY_MS * 2 ** (retryCountRef.current - 1),
              RETRY_MAX_DELAY_MS
            )

            if (isOnlineRef.current) {
              console.log(
                `[Stations] Scheduling retry ${nextAttempt}/${TOTAL_ATTEMPTS} in ${delay}ms`
              )
            }
          } else {
            pendingRequestRef.current = null
            setHasDefinitiveApiFailure(true)

            if (recoverable) {
              console.log("[Stations] Retry limit reached")
            } else {
              console.log("[Stations] No retry scheduled for non-recoverable error")
            }
          }
        }
      } finally {
        if (
          pendingRequest.requestId === requestId.current &&
          abortControllerRef.current === controller
        ) {
          abortControllerRef.current = null
        }

        if (
          !controller.signal.aborted &&
          pendingRequest.requestId === requestId.current &&
          pendingRequestRef.current &&
          isOnlineRef.current &&
          retryCountRef.current > 0
        ) {
          retryTimeoutRef.current = setTimeout(() => {
            retryTimeoutRef.current = null
            void executeRequest(pendingRequest)
          }, Math.min(
            RETRY_BASE_DELAY_MS * 2 ** (retryCountRef.current - 1),
            RETRY_MAX_DELAY_MS
          ))
        }
      }
    },
    []
  )

  const scheduleInitialRequest = useCallback(
    (pendingRequest: PendingRequest) => {
      if (!isOnlineRef.current) return

      clearDebounce()
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null
        void executeRequest(pendingRequest)
      }, 500)
    },
    [clearDebounce, executeRequest]
  )

  const handleRegionChange = useCallback(
    (bounds: MapBounds) => {
      const north = Number(bounds.north.toFixed(4))
      const south = Number(bounds.south.toFixed(4))
      const east = Number(bounds.east.toFixed(4))
      const west = Number(bounds.west.toFixed(4))
      const normalizedBounds = { north, south, east, west }
      const boundsKey = `${north},${south},${east},${west}`

      if (
        boundsKey === lastRequestedBounds.current ||
        boundsKey === scheduledBounds.current
      ) {
        return
      }

      clearDebounce()
      clearRetryTimer()
      const hadPendingRequest =
        pendingRequestRef.current !== null ||
        debounceRef.current !== null ||
        retryTimeoutRef.current !== null ||
        abortControllerRef.current !== null

      if (hadPendingRequest) {
        console.log("[Stations] Request cancelled: replaced by newer query")
      }

      abortControllerRef.current?.abort()
      abortControllerRef.current = null

      const pendingRequest = {
        bounds: normalizedBounds,
        boundsKey,
        requestId: ++requestId.current,
      }

      retryCountRef.current = 0
      setHasApiError(false)
      setHasDefinitiveApiFailure(false)
      pendingRequestRef.current = pendingRequest
      scheduledBounds.current = boundsKey

      if (!isOnlineRef.current && !retriesSuspendedRef.current) {
        console.log("[Stations] Retries suspended: no internet connection")
        retriesSuspendedRef.current = true
      }

      scheduleInitialRequest(pendingRequest)
    },
    [clearDebounce, clearRetryTimer, scheduleInitialRequest]
  )

  const addStations = useCallback((newStations: Station[]) => {
    setStations((currentStations) =>
      mergeStations(currentStations, newStations)
    )
  }, [])

  useEffect(() => {
    isOnlineRef.current = isOnline

    if (!isOnline) {
      if (pendingRequestRef.current && !retriesSuspendedRef.current) {
        console.log("[Stations] Retries suspended: no internet connection")
        retriesSuspendedRef.current = true
      }

      clearDebounce()
      clearRetryTimer()
      abortControllerRef.current?.abort()
      abortControllerRef.current = null
      return
    }

    if (retriesSuspendedRef.current) {
      console.log("[Stations] Retrying after internet connection restored")
      retriesSuspendedRef.current = false
    }

    const pendingRequest = pendingRequestRef.current

    if (
      !pendingRequest ||
      abortControllerRef.current ||
      debounceRef.current ||
      retryTimeoutRef.current
    ) {
      return
    }

    void executeRequest(pendingRequest)
  }, [
    clearDebounce,
    clearRetryTimer,
    executeRequest,
    isOnline,
  ])

  useEffect(() => {
    return () => {
      requestId.current += 1
      clearDebounce()
      clearRetryTimer()
      if (
        pendingRequestRef.current ||
        debounceRef.current ||
        retryTimeoutRef.current ||
        abortControllerRef.current
      ) {
        console.log("[Stations] Request cancelled: component unmounted")
      }
      pendingRequestRef.current = null
      abortControllerRef.current?.abort()
      abortControllerRef.current = null
    }
  }, [clearDebounce, clearRetryTimer])

  return {
    stations,
    addStations,
    handleRegionChange,
    hasApiError,
    hasDefinitiveApiFailure,
  }
}
