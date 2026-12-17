import type { FavoriteRepository } from "@/domain/repositories/IFavoriteRepository"

export class RemoveFavorite {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  execute(stationId: number): Promise<void> {
    return this.favoriteRepository.remove(stationId)
  }
}
