export type Coordinate = [number, number]

export type ForegroundPermission = {
  granted: boolean
  canAskAgain: boolean
}

export interface LocationService {
  requestForegroundPermission(): Promise<ForegroundPermission>
  hasServicesEnabled(): Promise<boolean>
  getLastKnownCoordinate(): Promise<Coordinate | undefined>
  getCurrentCoordinate(): Promise<Coordinate>
  openLocationSettings(): Promise<void>
  watchHeading(onHeading: (heading: number) => void): Promise<() => void>
}
