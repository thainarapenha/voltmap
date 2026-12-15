import { useCallback, useEffect, useRef, useState } from "react"
import { Alert } from "react-native"

import * as Location from "expo-location"

type Coordinate = [number, number]

export const useUserLocation = () => {
  const isMountedRef = useRef(true)
  const [centerCoordinate, setCenterCoordinate] = useState<
    Coordinate | undefined
  >()

  const locateMe = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()

      if (status !== "granted") {
        if (isMountedRef.current) {
          Alert.alert(
            "Permissão necessária",
            "Permita o acesso à localização para centralizar o mapa na sua posição."
          )
        }
        return
      }

      const lastPosition = await Location.getLastKnownPositionAsync()

      if (lastPosition && isMountedRef.current) {
        setCenterCoordinate([
          lastPosition.coords.longitude,
          lastPosition.coords.latitude,
        ])
      }

      const currentPosition = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })

      if (isMountedRef.current) {
        setCenterCoordinate([
          currentPosition.coords.longitude,
          currentPosition.coords.latitude,
        ])
      }
    } catch {
      if (isMountedRef.current) {
        Alert.alert(
          "Erro de localização",
          "Não foi possível obter sua localização. Verifique se o GPS está ativado e tente novamente."
        )
      }
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    void locateMe()

    return () => {
      isMountedRef.current = false
    }
  }, [locateMe])

  return { centerCoordinate, locateMe }
}
