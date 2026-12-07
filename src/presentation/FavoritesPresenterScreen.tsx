import { useCallback, useState } from "react"
import { Alert, Pressable } from "react-native"

import { Ionicons } from "@expo/vector-icons"
import { useFocusEffect, useRouter } from "expo-router"

import { FavoriteStationCard } from "@/components/FavoriteStationCard"

import type { Station } from "@/domain/entities/station"

import {
  getFavorites,
  removeFavorite,
} from "@/infrastructure/storage/favoritesStorage"

import theme from "@/theme"

import {
  EmptyContainer,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
  FavoriteContent,
  Header,
  Screen,
  ScreenTitle,
} from "./FavoritesPresenterScreen.styles"

export const FavoritesPresenterScreen = () => {
  const router = useRouter()

  const [favorites, setFavorites] = useState<Station[]>([])
  const [loading, setLoading] = useState(true)
  const [removingId, setRemovingId] = useState<number | null>(null)

  const handleSelectFavorite = (stationId: number) => {
    router.navigate({
      pathname: "/(tabs)",
      params: {
        favoriteStationId: String(stationId),
      },
    })
  }

  const handleRemoveFavorite = async (stationId: number) => {
    if (removingId !== null) return

    setRemovingId(stationId)

    try {
      await removeFavorite(stationId)

      setFavorites((currentFavorites) =>
        currentFavorites.filter(
          (station) => station.ID !== stationId
        )
      )
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível remover essa estação dos favoritos."
      )
    } finally {
      setRemovingId(null)
    }
  }

  useFocusEffect(
    useCallback(() => {
      let active = true

      const loadFavorites = async () => {
        setLoading(true)

        try {
          const result = await getFavorites()

          if (active) {
            setFavorites(result)
          }
        } catch {
          if (active) {
            Alert.alert(
              "Erro",
              "Não foi possível carregar seus favoritos."
            )
          }
        } finally {
          if (active) {
            setLoading(false)
          }
        }
      }

      loadFavorites()

      return () => {
        active = false
      }
    }, [])
  )

  return (
    <Screen>
      <Header>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao mapa"
          hitSlop={10}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.colors.text}
          />
        </Pressable>

        <ScreenTitle>Favoritos</ScreenTitle>
      </Header>

      {loading ? null : favorites.length === 0 ? (
        <EmptyContainer>
          <EmptyIcon>
            <Ionicons
              name="bookmark-outline"
              size={38}
              color={theme.colors.text}
            />
          </EmptyIcon>

          <EmptyTitle>Nenhuma estação salva</EmptyTitle>

          <EmptyDescription>
            As estações que você salvar aparecerão aqui.
          </EmptyDescription>
        </EmptyContainer>
      ) : (
        <FavoriteContent
          contentContainerStyle={{
            padding: 20,
            paddingBottom: 36,
          }}
          showsVerticalScrollIndicator={false}
        >
          {favorites.map((station) => (
            <FavoriteStationCard
              key={station.ID}
              station={station}
              removing={removingId !== null}
              onRemove={handleRemoveFavorite}
              onSelect={handleSelectFavorite}
            />
          ))}
        </FavoriteContent>
      )}
    </Screen>
  )
}
