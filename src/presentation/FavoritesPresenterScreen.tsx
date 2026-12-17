import { useCallback } from "react"
import { Alert, Pressable } from "react-native"

import { Ionicons } from "@expo/vector-icons"
import { useFocusEffect, useRouter } from "expo-router"

import { FavoriteStationCard } from "@/components/FavoriteStationCard"

import { useFavoritesController } from "@/presentation/controllers/useFavoritesController"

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

  const {
    favorites,
    loading,
    removingId,
    loadFavorites,
    removeFavorite,
  } = useFavoritesController()

  const handleSelectFavorite = (stationId: number) => {
    router.navigate({
      pathname: "/(tabs)",
      params: {
        favoriteStationId: String(stationId),
      },
    })
  }

  const handleRemoveFavorite = async (stationId: number) => {
    try {
      await removeFavorite(stationId)
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível remover essa estação dos favoritos."
      )
    }
  }

  useFocusEffect(
    useCallback(() => {
      let active = true

      const loadOnFocus = async () => {
        try {
          if (active) await loadFavorites()
        } catch {
          if (active) {
            Alert.alert(
              "Erro",
              "Não foi possível carregar seus favoritos."
            )
          }
        }
      }

      loadOnFocus()

      return () => {
        active = false
      }
    }, [loadFavorites])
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

        <ScreenTitle>Estações salvas</ScreenTitle>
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
