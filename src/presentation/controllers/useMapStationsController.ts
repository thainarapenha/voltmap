import { useCallback, useEffect, useRef, useState } from "react"

import type { Station } from "@/domain/entities/station"
import type { StationBounds } from "@/domain/repositories/IStationRepository"
import { mergeStations } from "@/utils/stations"

import { dependencies } from "./composition"

export type MapBounds = StationBounds

export const useMapStationsController = () => {
  const requestId = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastRequestedBounds = useRef<string | null>(null)
  const scheduledBounds = useRef<string | null>(null)
  const [stations, setStations] = useState<Station[]>([])
  const [hasApiError, setHasApiError] = useState(false)

  const handleRegionChange = useCallback((bounds: MapBounds) => {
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

    if (debounceRef.current) clearTimeout(debounceRef.current)
    abortControllerRef.current?.abort()

    const controller = new AbortController()
    const currentRequestId = ++requestId.current

    abortControllerRef.current = controller
    scheduledBounds.current = boundsKey

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await dependencies.findStationsByBounds.execute(
          normalizedBounds,
          controller.signal
        )

        if (
          controller.signal.aborted ||
          currentRequestId !== requestId.current
        ) {
          return
        }

        setStations((currentStations) =>
          mergeStations(currentStations, result)
        )
        setHasApiError(false)
        lastRequestedBounds.current = boundsKey
      } catch (error) {
        if (
          !controller.signal.aborted &&
          currentRequestId === requestId.current
        ) {
          setHasApiError(true)
          console.error("Failed to load charging stations:", error)
        }
      } finally {
        if (currentRequestId === requestId.current) {
          scheduledBounds.current = null
        }
      }
    }, 500)
  }, [])

  const addStations = useCallback((newStations: Station[]) => {
    setStations((currentStations) =>
      mergeStations(currentStations, newStations)
    )
  }, [])

  useEffect(() => {
    return () => {
      requestId.current += 1
      if (debounceRef.current) clearTimeout(debounceRef.current)
      abortControllerRef.current?.abort()
    }
  }, [])

  return { stations, addStations, handleRegionChange, hasApiError }
}
