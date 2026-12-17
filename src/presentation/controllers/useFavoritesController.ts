import { useCallback, useState } from "react"

import type { Station } from "@/domain/entities/station"

import { dependencies } from "./composition"

export const useFavoritesController = () => {
  const [favorites, setFavorites] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState<number | null>(null)

  const loadFavorites = useCallback(async () => {
    setLoading(true)
    try {
      setFavorites(await dependencies.getFavorites.execute())
    } finally {
      setLoading(false)
    }
  }, [])

  const removeFavorite = useCallback(async (stationId: number) => {
    if (removingId !== null) return

    setRemovingId(stationId)
    try {
      await dependencies.removeFavorite.execute(stationId)
      setFavorites((current) => current.filter((station) => station.ID !== stationId))
    } finally {
      setRemovingId(null)
    }
  }, [removingId])

  return { favorites, loading, removingId, loadFavorites, removeFavorite }
}
