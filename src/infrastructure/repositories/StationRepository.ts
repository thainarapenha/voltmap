import type { Station } from "@/domain/entities/station"
import type {
    StationBounds,
    StationRepository,
} from "@/domain/repositories/IStationRepository"

import { StationRemoteDataSource } from "@/infrastructure/data/remote/StationRemoteDataSource"

export class StationRepositoryImpl implements StationRepository {
  constructor(
    private readonly remoteDataSource: StationRemoteDataSource
  ) {}

  findByBounds(
    bounds: StationBounds,
    signal?: AbortSignal
  ): Promise<Station[]> {
    return this.remoteDataSource.findByBounds(bounds, signal)
  }
}
