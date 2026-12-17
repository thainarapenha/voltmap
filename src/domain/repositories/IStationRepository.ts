import type { Station } from "@/domain/entities/station"

export type StationBounds = {
  north: number
  south: number
  east: number
  west: number
}

export interface StationRepository {
  findByBounds(bounds: StationBounds, signal?: AbortSignal): Promise<Station[]>
}
