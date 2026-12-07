import AsyncStorage from "@react-native-async-storage/async-storage"

import type { Station } from "@/domain/entities/station"

const FAVORITES_STORAGE_KEY = "@voltra:favorites"

export const getFavorites = async (): Promise<Station[]> => {
  try {
    const storedFavorites = await AsyncStorage.getItem(
      FAVORITES_STORAGE_KEY
    )

    if (!storedFavorites) return []

    const parsedFavorites: Station[] = JSON.parse(storedFavorites)

    return Array.isArray(parsedFavorites) ? parsedFavorites : []
  } catch (error) {
    console.error("Failed to load favorite stations:", error)
    return []
  }
}

export const addFavorite = async (station: Station): Promise<void> => {
  try {
    const favorites = await getFavorites()

    const alreadyFavorite = favorites.some(
      (favorite) => favorite.ID === station.ID
    )

    if (alreadyFavorite) return

    await AsyncStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([...favorites, station])
    )
  } catch (error) {
    console.error("Failed to add favorite station:", error)
    throw error
  }
}

export const removeFavorite = async (stationId: number): Promise<void> => {
  try {
    const favorites = await getFavorites()

    const updatedFavorites = favorites.filter(
      (favorite) => favorite.ID !== stationId
    )

    await AsyncStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(updatedFavorites)
    )
  } catch (error) {
    console.error("Failed to remove favorite station:", error)
    throw error
  }
}

export const isFavorite = async (stationId: number): Promise<boolean> => {
  const favorites = await getFavorites()

  return favorites.some((favorite) => favorite.ID === stationId)
}