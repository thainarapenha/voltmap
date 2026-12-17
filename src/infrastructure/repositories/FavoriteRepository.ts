import type { Station } from "@/domain/entities/station"
import type { FavoriteRepository } from "@/domain/repositories/IFavoriteRepository"

import { FavoriteLocalDataSource } from "@/infrastructure/data/local/FavoriteLocalDataSource"

export class FavoriteRepositoryImpl implements FavoriteRepository {
  constructor(
    private readonly localDataSource: FavoriteLocalDataSource
  ) {}

  getAll(): Promise<Station[]> {
    return this.localDataSource.getAll()
  }

  async add(station: Station): Promise<void> {
    const favorites = await this.localDataSource.getAll()

    if (favorites.some((favorite) => favorite.ID === station.ID)) return

    await this.localDataSource.saveAll([...favorites, station])
  }

  async remove(stationId: number): Promise<void> {
    const favorites = await this.localDataSource.getAll()
    await this.localDataSource.saveAll(
      favorites.filter((favorite) => favorite.ID !== stationId)
    )
  }

  async isFavorite(stationId: number): Promise<boolean> {
    const favorites = await this.localDataSource.getAll()
    return favorites.some((favorite) => favorite.ID === stationId)
  }
}
