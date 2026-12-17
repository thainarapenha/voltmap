import type { Station } from "@/domain/entities/station"
import type {
    StationBounds,
    StationRepository,
} from "@/domain/repositories/IStationRepository"

export class FindStationsByBounds {
  constructor(private readonly stationRepository: StationRepository) {}

  execute(bounds: StationBounds, signal?: AbortSignal): Promise<Station[]> {
    return this.stationRepository.findByBounds(bounds, signal)
  }
}
