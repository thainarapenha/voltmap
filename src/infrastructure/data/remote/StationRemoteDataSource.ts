import type { Station } from "@/domain/entities/station"
import type { StationBounds } from "@/domain/repositories/IStationRepository"
import { getStations } from "@/infrastructure/api/stations"

export class StationRemoteDataSource {
  findByBounds(
    bounds: StationBounds,
    signal?: AbortSignal
  ): Promise<Station[]> {
    const boundingbox = `(${bounds.north},${bounds.west}),(${bounds.south},${bounds.east})`

    return getStations(
      {
        boundingbox,
        maxresults: 500,
      },
      signal
    )
  }
}
