import { useCallback, useEffect, useRef, useState } from "react"

import type { Station } from "@/domain/entities/station"
import { getStations } from "@/infrastructure/api/stations"

import { mergeStations } from "@/utils/stations"

export type MapBounds = {
  north: number
  south: number
  east: number
  west: number
}

export const useMapStations = () => {
  const requestId = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastRequestedBounds = useRef<string | null>(null)
  const scheduledBounds = useRef<string | null>(null)
  const [stations, setStations] = useState<Station[]>([])

  const handleRegionChange = useCallback((bounds: MapBounds) => {
    const north = Number(bounds.north.toFixed(4))
    const south = Number(bounds.south.toFixed(4))
    const east = Number(bounds.east.toFixed(4))
    const west = Number(bounds.west.toFixed(4))

    const boundingbox = `(${north},${west}),(${south},${east})`

    if (
      boundingbox === lastRequestedBounds.current ||
      boundingbox === scheduledBounds.current
    ) {
      return
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    abortControllerRef.current?.abort()

    const controller = new AbortController()
    const currentRequestId = ++requestId.current

    abortControllerRef.current = controller
    scheduledBounds.current = boundingbox

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await getStations(
          {
            boundingbox,
            maxresults: 500,
          },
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

        lastRequestedBounds.current = boundingbox
      } catch (error) {
        if (!controller.signal.aborted) {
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

      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }

      abortControllerRef.current?.abort()
    }
  }, [])

  return { stations, addStations, handleRegionChange }
}
