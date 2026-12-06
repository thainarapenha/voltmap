import { Ionicons } from "@expo/vector-icons"
import * as Location from "expo-location"
import { useEffect, useRef, useState } from "react"
import { Alert, StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { VoltmapMap } from "@/components/VoltmapMap"
import type { Station } from "@/domain/entities/station"
import theme from "@/theme"

import {
  Container,
  LocateButton,
  MapContainer,
} from "./HomePresenterScreen.styles"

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

export const HomePresenterScreen = () => {
  const insets = useSafeAreaInsets()

  const requestId = useRef(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastRequestedBounds = useRef<string | null>(null)
  const scheduledBounds = useRef<string | null>(null)

  const [centerCoordinate, setCenterCoordinate] = useState<
    [number, number] | undefined
  >()
  const [stations, setStations] = useState<Station[]>([])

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

  useEffect(() => {
    handleLocateMe()
  }, [])

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }

      requestId.current += 1
      abortControllerRef.current?.abort()
    }
  }, [])

  return (
    <Container>
      <StatusBar barStyle="light-content" />

      <MapContainer>
        <VoltmapMap
          centerCoordinate={centerCoordinate}
          stations={stations}
        />
      </MapContainer>

      <LocateButton
        activeOpacity={0.8}
        onPress={handleLocateMe}
        accessibilityRole="button"
        accessibilityLabel="Centralizar na minha localização"
        style={{ bottom: insets.bottom + 164 }}
      >
        <Ionicons name="locate" size={22} color={theme.colors.text} />
      </LocateButton>
    </Container>
  )
}
