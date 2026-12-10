import type { Station } from "@/domain/entities/station"
import { api } from "@/infrastructure/api/client"

export interface StationSearchParams {
  latitude?: number
  longitude?: number
  boundingbox?: string
  distance?: number
  distanceunit?: "KM" | "Miles"
  countrycode?: string
  maxresults?: number
  connectiontypeid?: number
  levelid?: number
  operatorid?: number
  statustypeid?: number
  usagetypeid?: number
}

export const getStations = async (
  params: StationSearchParams = {},
  signal?: AbortSignal
): Promise<Station[]> => {
  const response = await api.get("/poi/", {
    params: {
      output: "json",
      verbose: false,
      maxresults: 500,
      ...params,
    },
    signal,
  })

  return response.data
}
