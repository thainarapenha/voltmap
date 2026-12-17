import { useNavigation, useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { Alert, Keyboard, StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { StationBottomSheet } from "@/components/StationBottomSheet"
import { VoltmapMap } from "@/components/VoltmapMap"
import { Ionicons } from "@expo/vector-icons"

import type { Station } from "@/domain/entities/station"

import { useFavoriteLookupController } from "@/presentation/controllers/useFavoriteLookupController"
import { useMapStationsController } from "@/presentation/controllers/useMapStationsController"
import { useUserLocationController } from "@/presentation/controllers/useUserLocationController"

import {
  Container,
  LocateButton,
  MapContainer,
  SaveButton,
  SearchButton,
  SearchCloseButton,
  SearchInput,
  SearchInputRow,
  SearchPanel,
} from "./HomePresenterScreen.styles"

import { Palette } from "@/theme"


type HomeNavigation = {
  setParams: (params: { stationSheetOpen: boolean }) => void
}

type HomePresenterScreenProps = {
  favoriteStationId?: string
}

export const HomePresenterScreen = ({ favoriteStationId }: HomePresenterScreenProps) => {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<HomeNavigation>()

  const { centerCoordinate, locateMe } = useUserLocationController()
  const { stations, addStations, handleRegionChange } = useMapStationsController()
  const { getFavoriteById } = useFavoriteLookupController()

  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  useEffect(() => {
    navigation.setParams({
      stationSheetOpen: selectedStation !== null
    })
  }, [navigation, selectedStation])

  const handleStationPress = (stationId: number) => {
    const station = stations.find((item) => item.ID === stationId)

    if (station) {
      setSelectedStation(station)
    }
  }

  const handleSheetClose = () => {
    setSelectedStation(null)
    setSheetExpanded(false)
  }

  useEffect(() => {
    if (!favoriteStationId) return

    let active = true

    const openFavoriteStation = async () => {
      try {
        const station = await getFavoriteById(Number(favoriteStationId))

        if (!active) return

        if (!station) {
          Alert.alert(
            "Estação não encontrada",
            "Não foi possível localizar essa estação nos seus favoritos."
          )
          return
        }

        addStations([station])

        setSelectedStation(station)
      } catch {
        if (active) {
          Alert.alert(
            "Erro",
            "Não foi possível abrir a estação selecionada."
          )
        }
      } finally {
        if (active) {
          router.setParams({ favoriteStationId: undefined })
        }
      }
    }

    openFavoriteStation()

    return () => {
      active = false
    }
  }, [addStations, favoriteStationId, getFavoriteById, router])

  const handleSearchClose = () => {
    Keyboard.dismiss()
    setIsSearchOpen(false)
  }

  return (
    <Container>
      <StatusBar barStyle="light-content" />

      <MapContainer>
        <VoltmapMap
          centerCoordinate={centerCoordinate}
          stations={stations}
          selectedStationId={selectedStation?.ID ?? null}
          sheetExpanded={sheetExpanded}
          onStationPress={handleStationPress}
          onRegionChange={handleRegionChange}
        />
      </MapContainer>

      {isSearchOpen ? (
        <SearchPanel style={{ top: insets.top + 66 }}>
          <SearchInputRow>
            <Ionicons
              name="search"
              size={20}
              color={Palette.surface}
            />

            <SearchInput
              autoFocus
              placeholder="Pesquisar..."
              placeholderTextColor="rgba(232, 244, 242, 0.6)"
              returnKeyType="search"
            />

            <SearchCloseButton
              onPress={handleSearchClose}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close"
                size={22}
                color={Palette.surface}
              />
            </SearchCloseButton>
          </SearchInputRow>
        </SearchPanel>
      ) : (
        <SearchButton
          activeOpacity={0.8}
          onPress={() => setIsSearchOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Pesquisar estações"
          style={{ top: insets.top + 66 }}
        >
          <Ionicons name="search" size={22} color={Palette.surface} />
        </SearchButton>
      )}

      <SaveButton
        activeOpacity={0.8}
        onPress={() => router.navigate("/(tabs)/favorites")}
        accessibilityRole="button"
        accessibilityLabel="Abrir favoritos"
        style={{ top: insets.top + 122 }}
      >
        <Ionicons name="bookmark-outline" size={22} color={Palette.surface} />
      </SaveButton>

      <LocateButton
        activeOpacity={0.8}
        onPress={locateMe}
        accessibilityRole="button"
        accessibilityLabel="Centralizar na minha localização"
        style={{ top: insets.top + 178 }}
      >
        <Ionicons name="locate" size={22} color={Palette.surface} />
      </LocateButton>

      {selectedStation && (
        <StationBottomSheet
          station={selectedStation}
          onClose={handleSheetClose}
          onExpandChange={setSheetExpanded}
        />
      )}
    </Container>
  )
}
