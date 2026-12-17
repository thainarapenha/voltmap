import type { Station } from "@/domain/entities/station"

export interface FavoriteRepository {
  getAll(): Promise<Station[]>
  add(station: Station): Promise<void>
  remove(stationId: number): Promise<void>
  isFavorite(stationId: number): Promise<boolean>
}
