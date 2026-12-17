import { useEffect, useState } from "react"

import type { Station } from "@/domain/entities/station"

import { dependencies } from "./composition"

export const useStationFavoriteController = (station: Station) => {
  const [favorite, setFavorite] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  useEffect(() => {
    let active = true
    setFavorite(false)

    void dependencies.isFavorite.execute(station.ID).then((result) => {
      if (active) setFavorite(result)
    })

    return () => {
      active = false
    }
  }, [station.ID])

  const toggleFavorite = async () => {
    if (favoriteLoading) return

    setFavoriteLoading(true)
    try {
      if (favorite) {
        await dependencies.removeFavorite.execute(station.ID)
        setFavorite(false)
      } else {
        await dependencies.addFavorite.execute(station)
        setFavorite(true)
      }
    } finally {
      setFavoriteLoading(false)
    }
  }

  return { favorite, favoriteLoading, toggleFavorite }
}
