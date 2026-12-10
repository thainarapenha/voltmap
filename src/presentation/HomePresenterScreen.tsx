import { useNavigation } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { Alert, Keyboard, StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Ionicons } from "@expo/vector-icons"
import * as Location from "expo-location"

import { StationBottomSheet } from "@/components/StationBottomSheet"
import { VoltmapMap } from "@/components/VoltmapMap"

import type { Station } from "@/domain/entities/station"

import { getStations } from "@/infrastructure/api/stations"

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

import { useRouter } from "expo-router"

import { getFavorites } from "@/infrastructure/storage/favoritesStorage"

type HomePresenterScreenProps = {
  favoriteStationId?: string
}

type MapBounds = {
  north: number
  south: number
  east: number
  west: number
}

const mergeStations = (
  currentStations: Station[],
  newStations: Station[]
): Station[] => {
  const stationsById = new Map(
    currentStations.map((station) => [station.ID, station])
  )

  newStations.forEach((station) => {
    stationsById.set(station.ID, station)
  })

  return Array.from(stationsById.values())
}

export const HomePresenterScreen = ({
  favoriteStationId,
}: HomePresenterScreenProps) => {
  const router = useRouter()

  const insets = useSafeAreaInsets()
  const navigation = useNavigation<any>()

  const requestId = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastRequestedBounds = useRef<string | null>(null)
  const scheduledBounds = useRef<string | null>(null)

  const [centerCoordinate, setCenterCoordinate] = useState<
    [number, number] | undefined
  >()
  const [stations, setStations] = useState<Station[]>([])
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    navigation.setParams({ stationSheetOpen: selectedStation !== null })
  }, [navigation, selectedStation])

  const handleLocateMe = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()

      if (status !== "granted") {
        Alert.alert(
          "Permissão necessária",
          "Permita o acesso à localização para centralizar o mapa na sua posição."
        )
        return
      }

      const lastPosition = await Location.getLastKnownPositionAsync()

      if (lastPosition) {
        setCenterCoordinate([
          lastPosition.coords.longitude,
          lastPosition.coords.latitude,
        ])
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })

      setCenterCoordinate([
        currentPosition.coords.longitude,
        currentPosition.coords.latitude,
      ])
    } catch {
      Alert.alert(
        "Erro de localização",
        "Não foi possível obter sua localização. Verifique se o GPS está ativado e tente novamente."
      )
    }
  }

  const handleRegionChange = (bounds: MapBounds) => {
    const north = Number(bounds.north.toFixed(4))
    const south = Number(bounds.south.toFixed(4))
    const east = Number(bounds.east.toFixed(4))
    const west = Number(bounds.west.toFixed(4))

    const boundingbox = `(${north},${west}),(${south},${east})`

    if (
      boundingbox === lastRequestedBounds.current ||
      boundingbox === scheduledBounds.current
    ) {
      return
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    abortControllerRef.current?.abort()

    const controller = new AbortController()
    const currentRequestId = ++requestId.current

    abortControllerRef.current = controller
    scheduledBounds.current = boundingbox

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await getStations(
          {
            boundingbox,
            maxresults: 500,
          },
          controller.signal
        )

        if (
          controller.signal.aborted ||
          currentRequestId !== requestId.current
        ) {
          return
        }

        setStations((currentStations) =>
          mergeStations(currentStations, result)
        )

        lastRequestedBounds.current = boundingbox
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Failed to load charging stations:", error)
        }
      } finally {
        if (currentRequestId === requestId.current) {
          scheduledBounds.current = null
        }
      }
    }, 500)
  }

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
    handleLocateMe()
  }, [])

  useEffect(() => {
    return () => {
      requestId.current += 1

      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }

      abortControllerRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (!favoriteStationId) return

    let active = true

    const openFavoriteStation = async () => {
      try {
        const favorites = await getFavorites()

        if (!active) return

        const station = favorites.find(
          (item) => item.ID === Number(favoriteStationId)
        )

        if (!station) {
          Alert.alert(
            "Estação não encontrada",
            "Não foi possível localizar essa estação nos seus favoritos."
          )
          return
        }

        setStations((currentStations) =>
          mergeStations(currentStations, [station])
        )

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
  }, [favoriteStationId, router])

  const handleSearchClose = () => {
    Keyboard.dismiss()
    setIsSearchOpen(false)
    setSearchQuery("")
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
              value={searchQuery}
              onChangeText={setSearchQuery}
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
        onPress={handleLocateMe}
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
