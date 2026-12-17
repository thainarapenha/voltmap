import { useCallback, useEffect, useRef, useState } from "react"
import { Alert } from "react-native"

import type { Coordinate } from "@/infrastructure/services/LocationService"

import { dependencies } from "./composition"

export const useUserLocationController = () => {
  const isMountedRef = useRef(true)
  const [centerCoordinate, setCenterCoordinate] = useState<
    Coordinate | undefined
  >()

  const locateMe = useCallback(async () => {
    try {
      const permissionGranted =
        await dependencies.locationService.requestForegroundPermission()

      if (!permissionGranted) {
        if (isMountedRef.current) {
          Alert.alert(
            "Permissão necessária",
            "Permita o acesso à localização para centralizar o mapa na sua posição."
          )
        }
        return
      }

      const lastCoordinate =
        await dependencies.locationService.getLastKnownCoordinate()

      if (lastCoordinate && isMountedRef.current) {
        setCenterCoordinate(lastCoordinate)
      }

      const currentCoordinate =
        await dependencies.locationService.getCurrentCoordinate()

      if (isMountedRef.current) setCenterCoordinate(currentCoordinate)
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
