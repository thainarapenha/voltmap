import type {
  Coordinate,
  LocationService,
} from "@/infrastructure/services/LocationService"

export type UserLocationResult =
  | { status: "permission-denied"; canAskAgain: boolean }
  | { status: "location-disabled" }
  | { status: "error" }
  | { status: "success"; coordinate: Coordinate }

const isValidCoordinate = (coordinate: Coordinate) => {
  const [longitude, latitude] = coordinate

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  )
}

export class GetUserLocation {
  constructor(private readonly locationService: LocationService) {}

  async getLastKnownCoordinate(): Promise<Coordinate | undefined> {
    try {
      const coordinate = await this.locationService.getLastKnownCoordinate()

      if (!coordinate || !isValidCoordinate(coordinate)) return undefined

      return coordinate
    } catch {
      return undefined
    }
  }

  async execute(): Promise<UserLocationResult> {
    try {
      const permission =
        await this.locationService.requestForegroundPermission()

      if (!permission.granted) {
        return {
          status: "permission-denied",
          canAskAgain: permission.canAskAgain,
        }
      }

      if (!(await this.locationService.hasServicesEnabled())) {
        return { status: "location-disabled" }
      }

      const coordinate = await this.locationService.getCurrentCoordinate()

      if (!isValidCoordinate(coordinate)) return { status: "error" }

      return { status: "success", coordinate }
    } catch {
      return { status: "error" }
    }
  }
}
