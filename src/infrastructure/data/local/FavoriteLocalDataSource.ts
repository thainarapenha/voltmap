import AsyncStorage from "@react-native-async-storage/async-storage"

import type { Station } from "@/domain/entities/station"

const FAVORITES_STORAGE_KEY = "@voltmap:favorites"

export class FavoriteLocalDataSource {
  async getAll(): Promise<Station[]> {
    try {
      const storedFavorites = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)

      if (!storedFavorites) return []

      const parsedFavorites: Station[] = JSON.parse(storedFavorites)

      return Array.isArray(parsedFavorites) ? parsedFavorites : []
    } catch (error) {
      console.error("Failed to load favorite stations:", error)
      return []
    }
  }

  async saveAll(favorites: Station[]): Promise<void> {
    await AsyncStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(favorites)
    )
  }
}
