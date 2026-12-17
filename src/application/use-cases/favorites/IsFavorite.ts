import type { FavoriteRepository } from "@/domain/repositories/IFavoriteRepository"

export class IsFavorite {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  execute(stationId: number): Promise<boolean> {
    return this.favoriteRepository.isFavorite(stationId)
  }
}
