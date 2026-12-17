import { useNavigation, useRouter } from "expo-router"
import { useEffect, useState } from "react"
import { Alert, Keyboard, StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { StationBottomSheet } from "@/components/StationBottomSheet"
import { ConnectionStatusBanner } from "@/components/ConnectionStatusBanner"
import { StationLoadFailureNotice } from "@/components/StationLoadFailureNotice"
import { VoltmapMap } from "@/components/VoltmapMap"
import { Ionicons } from "@expo/vector-icons"

import type { Station } from "@/domain/entities/station"

import { useFavoriteLookupController } from "@/presentation/controllers/useFavoriteLookupController"
import { useConnectivityController } from "@/presentation/controllers/useConnectivityController"
import { useMapStationsController } from "@/presentation/controllers/useMapStationsController"
import { useUserLocationController } from "@/presentation/controllers/useUserLocationController"

import {
  Container,
  LocateButton,
  LocationGate,
  LocationGateAction,
  LocationGateActionLabel,
  LocationGateMessage,
  LocationGateTitle,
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

  const {
    state: locationState,
    centerCoordinate,
    locateMe,
    openLocationSettings,
  } = useUserLocationController()

  const connectivityState = useConnectivityController()
  const {
    stations,
    addStations,
    handleRegionChange,
    hasApiError,
    hasDefinitiveApiFailure,
  } = useMapStationsController(connectivityState.status !== "offline")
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
    if (locationState.status !== "success") return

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
  }, [addStations, favoriteStationId, getFavoriteById, locationState.status, router])

  const handleSearchClose = () => {
    Keyboard.dismiss()
    setIsSearchOpen(false)
  }

  if (locationState.status !== "success") {
    const permissionDenied = locationState.status === "permission-denied"
    const settingsRequired =
      permissionDenied && !locationState.canAskAgain

    const title = permissionDenied
        ? "Localização necessária"
        : locationState.status === "location-disabled"
          ? "Ative o GPS"
          : "Não foi possível obter sua localização"

    const message = permissionDenied
        ? settingsRequired
          ? "A permissão foi bloqueada. Abra as configurações do sistema e permita o acesso à localização para usar o mapa."
          : "O Voltmap precisa da sua localização atual para centralizar o mapa e encontrar estações próximas."
        : locationState.status === "location-disabled"
          ? "O serviço de localização está desativado. Ative-o para continuar usando o mapa."
          : "Não foi possível determinar sua posição atual. Verifique as configurações de localização e tente novamente."

    const actionLabel = permissionDenied
      ? settingsRequired
        ? "Abrir configurações"
        : "Permitir localização"
      : locationState.status === "location-disabled"
        ? "Ativar localização"
        : "Tentar novamente"

    const handleAction = () => {
      if (permissionDenied && settingsRequired) {
        void openLocationSettings()
        return
      }

      if (locationState.status === "location-disabled") {
        void openLocationSettings()
        return
      }

      void locateMe()
    }

    if (locationState.status === "loading") {
      return <Container />
    }

    return (
      <Container>
        <StatusBar barStyle="light-content" />
        <LocationGate>
          <Ionicons
            name={locationState.status === "error" ? "warning" : "location"}
            size={52}
            color={Palette.surface}
          />
          <LocationGateTitle>{title}</LocationGateTitle>
          <LocationGateMessage>{message}</LocationGateMessage>
          <LocationGateAction onPress={handleAction} activeOpacity={0.8}>
            <LocationGateActionLabel>{actionLabel}</LocationGateActionLabel>
          </LocationGateAction>
        </LocationGate>
      </Container>
    )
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

      <ConnectionStatusBanner
        connectivityStatus={connectivityState.status}
        hasApiError={hasApiError}
      />

      {hasDefinitiveApiFailure && connectivityState.status !== "offline" && (
        <StationLoadFailureNotice topInset={insets.top} />
      )}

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
        onPress={() => void locateMe()}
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
