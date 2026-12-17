import * as Location from "expo-location"

import type {
  Coordinate,
  LocationService,
} from "@/infrastructure/services/LocationService"

export class ExpoLocationService implements LocationService {
  async requestForegroundPermission(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync()
    return status === "granted"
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

  async watchHeading(onHeading: (heading: number) => void): Promise<() => void> {
    const subscription = await Location.watchHeadingAsync(
      ({ trueHeading, magHeading }) => {
        onHeading(trueHeading >= 0 ? trueHeading : magHeading)
      }
    )

    return () => subscription.remove()
  }
}
