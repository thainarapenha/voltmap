import type { Station } from "@/domain/entities/station"
import type { FavoriteRepository } from "@/domain/repositories/IFavoriteRepository"

export class AddFavorite {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  execute(station: Station): Promise<void> {
    return this.favoriteRepository.add(station)
  }
}
