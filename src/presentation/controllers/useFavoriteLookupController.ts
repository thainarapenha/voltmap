import { useCallback } from "react"

import { dependencies } from "./composition"

export const useFavoriteLookupController = () => {
  const getFavoriteById = useCallback(async (stationId: number) => {
    const favorites = await dependencies.getFavorites.execute()
    return favorites.find((station) => station.ID === stationId)
  }, [])

  return { getFavoriteById }
}
