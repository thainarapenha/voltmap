import type { Station } from "@/domain/entities/station"

const CACHE_TTL = 5 * 60 * 1000
const MAX_CACHE_SIZE = 30
const MAX_RESULTS = 500

export type StationCacheBounds = {
  north: number
  south: number
  east: number
  west: number
}

type CacheEntry = {
  bounds: StationCacheBounds
  stations: Station[]
  expiresAt: number
}

const stationCache = new Map<string, CacheEntry>()

const createBoundsKey = (bounds: StationCacheBounds) =>
  `${bounds.north.toFixed(4)},${bounds.south.toFixed(4)},${bounds.east.toFixed(4)},${bounds.west.toFixed(4)}`

const containsBounds = (
  outer: StationCacheBounds,
  inner: StationCacheBounds
) =>
  outer.north >= inner.north &&
  outer.south <= inner.south &&
  outer.east >= inner.east &&
  outer.west <= inner.west

const filterStationsByBounds = (
  stations: Station[],
  bounds: StationCacheBounds
) =>
  stations.filter((station) => {
    const latitude = station.AddressInfo?.Latitude
    const longitude = station.AddressInfo?.Longitude

    if (latitude == null || longitude == null) return false

    return (
      latitude <= bounds.north &&
      latitude >= bounds.south &&
      longitude <= bounds.east &&
      longitude >= bounds.west
    )
  })

export const getCachedStations = (
  bounds: StationCacheBounds
): Station[] | null => {
  const now = Date.now()

  for (const [key, entry] of stationCache.entries()) {
    if (now > entry.expiresAt) {
      stationCache.delete(key)
      continue
    }

    if (containsBounds(entry.bounds, bounds)) {
      // A result limit may mean the original area was incomplete.
      const isExactMatch = key === createBoundsKey(bounds)

      if (!isExactMatch && entry.stations.length >= MAX_RESULTS) {
        continue
      }

      // Move the accessed entry to the end of the Map.
      stationCache.delete(key)
      stationCache.set(key, entry)

      return filterStationsByBounds(entry.stations, bounds)
    }
  }

  return null
}

export const setCachedStations = (
  bounds: StationCacheBounds,
  stations: Station[]
): void => {
  const key = createBoundsKey(bounds)

  if (stationCache.has(key)) {
    stationCache.delete(key)
  }

  if (stationCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = stationCache.keys().next().value

    if (oldestKey) {
      stationCache.delete(oldestKey)
    }
  }

  stationCache.set(key, {
    bounds,
    stations,
    expiresAt: Date.now() + CACHE_TTL,
  })
}
