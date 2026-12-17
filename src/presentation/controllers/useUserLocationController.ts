import { useCallback, useEffect, useRef, useState } from "react"
import { AppState, type AppStateStatus } from "react-native"

import type { Coordinate } from "@/infrastructure/services/LocationService"
import type { UserLocationResult } from "@/application/use-cases/location/GetUserLocation"

import { dependencies } from "./composition"

export type UserLocationState =
  | { status: "loading" }
  | Extract<UserLocationResult, { status: "permission-denied" }>
  | Extract<UserLocationResult, { status: "location-disabled" }>
  | Extract<UserLocationResult, { status: "error" }>
  | Extract<UserLocationResult, { status: "success" }>

const MEANINGFUL_LOCATION_CHANGE_METERS = 10

const hasMeaningfulCoordinateChange = (
  previous: Coordinate,
  next: Coordinate
) => {
  const earthRadiusMeters = 6_371_000
  const [previousLongitude, previousLatitude] = previous
  const [nextLongitude, nextLatitude] = next
  const latitudeDelta = ((nextLatitude - previousLatitude) * Math.PI) / 180
  const longitudeDelta =
    ((nextLongitude - previousLongitude) * Math.PI) / 180
  const averageLatitude =
    ((previousLatitude + nextLatitude) / 2) * (Math.PI / 180)
  const northSouth = latitudeDelta * earthRadiusMeters
  const eastWest =
    longitudeDelta * Math.cos(averageLatitude) * earthRadiusMeters

  return Math.hypot(northSouth, eastWest) >= MEANINGFUL_LOCATION_CHANGE_METERS
}

export const useUserLocationController = () => {
  const isMountedRef = useRef(true)
  const inFlightRef = useRef(false)
  const requestIdRef = useRef(0)
  const stateRef = useRef<UserLocationState>({ status: "loading" })
  const [state, setState] = useState<UserLocationState>({ status: "loading" })

  const locateMe = useCallback(async (isInitialRequest = false) => {
    if (inFlightRef.current) return

    inFlightRef.current = true
    const requestId = ++requestIdRef.current
    const shouldShowGate =
      isInitialRequest || stateRef.current.status !== "success"

    if (shouldShowGate && isMountedRef.current) {
      stateRef.current = { status: "loading" }
      setState({ status: "loading" })
    }

    try {
      if (!shouldShowGate) {
        let currentLocationFinished = false

        const currentLocationPromise = dependencies.getUserLocation.execute()
        const lastKnownLocationPromise =
          dependencies.getUserLocation.getLastKnownCoordinate()

        void lastKnownLocationPromise.then((coordinate) => {
          if (
            currentLocationFinished ||
            !coordinate ||
            !isMountedRef.current ||
            requestId !== requestIdRef.current
          ) {
            return
          }

          stateRef.current = { status: "success", coordinate }
          setState({ status: "success", coordinate })
        })

        const result = await currentLocationPromise
        currentLocationFinished = true

        if (
          isMountedRef.current &&
          requestId === requestIdRef.current &&
          result.status === "success"
        ) {
          const previousCoordinate =
            stateRef.current.status === "success"
              ? stateRef.current.coordinate
              : undefined

          if (
            !previousCoordinate ||
            hasMeaningfulCoordinateChange(previousCoordinate, result.coordinate)
          ) {
            stateRef.current = result
            setState(result)
          }
        }

        return
      }

      const result = await dependencies.getUserLocation.execute()

      if (
        isMountedRef.current &&
        requestId === requestIdRef.current &&
        (shouldShowGate || result.status === "success")
      ) {
        stateRef.current = result
        setState(result)
      }
    } finally {
      inFlightRef.current = false
    }
  }, [])

  const openLocationSettings = useCallback(async () => {
    try {
      await dependencies.locationService.openLocationSettings()
    } finally {
      if (isMountedRef.current) void locateMe()
    }
  }, [locateMe])

  useEffect(() => {
    isMountedRef.current = true
    void locateMe(true)

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "active" && !inFlightRef.current) {
        void locateMe()
      }
    }

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    )

    return () => {
      isMountedRef.current = false
      requestIdRef.current += 1
      subscription.remove()
    }
  }, [locateMe])

  const centerCoordinate: Coordinate | undefined =
    state.status === "success" ? state.coordinate : undefined

  return { state, centerCoordinate, locateMe, openLocationSettings }
}
