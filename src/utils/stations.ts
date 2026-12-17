import type { Station } from "@/domain/entities/station"

export const mergeStations = (
  currentStations: Station[],
  newStations: Station[]
): Station[] => {
  const stationsById = new Map(
    currentStations.map((station) => [station.ID, station])
  )

  newStations.forEach((station) => {
    stationsById.set(station.ID, station)
  })

  return Array.from(stationsById.values())
}
