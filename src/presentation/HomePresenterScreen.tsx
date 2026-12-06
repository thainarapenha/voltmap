
import { Ionicons } from "@expo/vector-icons"
import * as Location from "expo-location"
import { useCallback, useEffect, useRef, useState } from "react"
import { Alert, StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { VoltmapMap } from "@/components/VoltmapMap"
import type { StationMapBounds } from "@/components/VoltmapMap.native"
import type { Station } from "@/domain/entities/station"
import { getStations } from "@/infrastructure/api/stations"
import theme from "@/theme"

import {
  Container,
  LocateButton,
  MapContainer,
} from "./HomePresenterScreen.styles"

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

  const handleRegionChange = useCallback((bounds: StationMapBounds) => {
    const { north, south, east, west } = bounds

    const boundingbox = `(${north.toFixed(4)},${west.toFixed(4)}),(${south.toFixed(4)},${east.toFixed(4)})`

    if (boundingbox === scheduledBounds.current) return

    if (
      boundingbox === lastRequestedBounds.current &&
      !scheduledBounds.current
    ) {
      return
    }

    requestId.current += 1

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    abortControllerRef.current?.abort()
    scheduledBounds.current = boundingbox

    debounceRef.current = setTimeout(async () => {
      const currentRequest = requestId.current
      const controller = new AbortController()

      abortControllerRef.current = controller
      scheduledBounds.current = null

      try {
        const nearbyStations = await getStations(
          {
            boundingbox,
            maxresults: 500,
          },
          controller.signal
        )

        if (currentRequest !== requestId.current) return

        lastRequestedBounds.current = boundingbox
        setStations(nearbyStations)

        console.log(
          `Área consultada: ${boundingbox} | Estações: ${nearbyStations.length}`
        )
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Erro ao buscar estações:", error)
        }
      }
    }, 500)
  }, [])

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
          onRegionChange={handleRegionChange}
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
