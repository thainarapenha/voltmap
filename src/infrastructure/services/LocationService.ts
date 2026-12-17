export type Coordinate = [number, number]

export interface LocationService {
  requestForegroundPermission(): Promise<boolean>
  getLastKnownCoordinate(): Promise<Coordinate | undefined>
  getCurrentCoordinate(): Promise<Coordinate>
  watchHeading(onHeading: (heading: number) => void): Promise<() => void>
}
