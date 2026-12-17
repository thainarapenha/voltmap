import * as Location from "expo-location"
import { Linking, Platform } from "react-native"

import type {
  Coordinate,
  LocationService,
} from "@/infrastructure/services/LocationService"

export class ExpoLocationService implements LocationService {
  async requestForegroundPermission() {
    const { status, canAskAgain } =
      await Location.requestForegroundPermissionsAsync()

    return { granted: status === "granted", canAskAgain }
  }

  async hasServicesEnabled(): Promise<boolean> {
    return Location.hasServicesEnabledAsync()
  }

  async getLastKnownCoordinate(): Promise<Coordinate | undefined> {
    const position = await Location.getLastKnownPositionAsync()

    if (!position) return undefined

    return [position.coords.longitude, position.coords.latitude]
  }

  async getCurrentCoordinate(): Promise<Coordinate> {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    })

    return [position.coords.longitude, position.coords.latitude]
  }

  async openLocationSettings(): Promise<void> {
    if (Platform.OS === "android") {
      try {
        await Location.enableNetworkProviderAsync()
        return
      } catch {
        // Fall back to the app settings when the system prompt is unavailable.
      }
    }

    await Linking.openSettings()
  }

  async watchHeading(onHeading: (heading: number) => void): Promise<() => void> {
    const subscription = await Location.watchHeadingAsync(
      ({ trueHeading, magHeading }) => {
        onHeading(trueHeading >= 0 ? trueHeading : magHeading)
      }
    )

    return () => subscription.remove()
  }
}
