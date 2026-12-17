import type { Station } from "@/domain/entities/station"
import type { FavoriteRepository } from "@/domain/repositories/IFavoriteRepository"

export class GetFavorites {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  execute(): Promise<Station[]> {
    return this.favoriteRepository.getAll()
  }
}
