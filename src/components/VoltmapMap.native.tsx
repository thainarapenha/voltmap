import { useEffect, useMemo, useRef, useState } from "react"
import { useWindowDimensions } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Ionicons } from "@expo/vector-icons"
import Mapbox from "@rnmapbox/maps"

import type { Station } from "@/domain/entities/station"
import { useHeadingController } from "@/presentation/controllers/useHeadingController"
import { Palette } from "@/theme"

import { MarkerContainer } from "./VoltmapMap.styles"

import chargingStationSelectedImage from "../assets/icons/charging-station-selected.png"
import chargingStationImage from "../assets/icons/charging-station.png"

type MapBounds = {
  north: number
  south: number
  east: number
  west: number
}

export type VoltmapMapProps = {
  centerCoordinate?: [number, number]
  stations?: Station[]
  selectedStationId?: number | null
  sheetExpanded?: boolean
  onStationPress?: (stationId: number) => void
  onRegionChange?: (bounds: MapBounds) => void
}

const COLLAPSED_VISIBLE_HEIGHT = 180

const mapboxAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN

if (mapboxAccessToken) {
  Mapbox.setAccessToken(mapboxAccessToken)
}

export const VoltmapMap = ({
  centerCoordinate,
  stations = [],
  selectedStationId,
  sheetExpanded = false,
  onStationPress,
  onRegionChange,
}: VoltmapMapProps) => {
  const mapRef = useRef<Mapbox.MapView>(null)
  const cameraRef = useRef<any>(null)
  const shapeSourceRef = useRef<Mapbox.ShapeSource>(null)
  const [mapReady, setMapReady] = useState(false)
  const lastUserCoordinateRef = useRef<string | null>(null)

  const stationsRef = useRef(stations)
  stationsRef.current = stations

  const { height } = useWindowDimensions()
  const insets = useSafeAreaInsets()

  const heading = useHeadingController()

  const sheetHeight = Math.max(
    Math.min(height - insets.top, height * (2 / 3)),
    1
  )

  const cameraPadding = useMemo(
    () => ({
      paddingTop: 0,
      paddingLeft: 0,
      paddingRight: 0,
      paddingBottom: sheetExpanded
        ? sheetHeight
        : COLLAPSED_VISIBLE_HEIGHT,
    }),
    [sheetExpanded, sheetHeight]
  )

  const stationFeatures = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: stations.flatMap((station) => {
        const latitude = station.AddressInfo?.Latitude
        const longitude = station.AddressInfo?.Longitude

        if (
          latitude == null ||
          longitude == null ||
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude)
        ) {
          return []
        }

        return [
          {
            type: "Feature" as const,
            id: station.ID,
            properties: {
              stationId: station.ID,
            },
            geometry: {
              type: "Point" as const,
              coordinates: [longitude, latitude],
            },
          },
        ]
      }),
    }),
    [stations]
  )

  useEffect(() => {
    if (!mapReady) return

    if (selectedStationId == null && !centerCoordinate) {
      return
    }

    const selectedStation = stationsRef.current.find(
      (station) => station.ID === selectedStationId
    )

    const latitude = selectedStation?.AddressInfo?.Latitude
    const longitude = selectedStation?.AddressInfo?.Longitude

    if (selectedStationId != null) {
      if (
        latitude == null ||
        longitude == null ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
      ) {
        return
      }

      cameraRef.current?.setCamera({
        centerCoordinate: [longitude, latitude],
        zoomLevel: 14,
        padding: cameraPadding,
        animationMode: "easeTo",
        animationDuration: 500,
      })

      return
    }

    if (!centerCoordinate) return

    cameraRef.current?.setCamera({
      centerCoordinate,
      zoomLevel: 15,
      padding: {
        paddingTop: 0,
        paddingLeft: 0,
        paddingRight: 0,
        paddingBottom: 0,
      },
      animationMode:
        lastUserCoordinateRef.current == null ? "moveTo" : "easeTo",
      animationDuration: lastUserCoordinateRef.current == null ? 0 : 1500,
    })

    lastUserCoordinateRef.current = centerCoordinate.join(",")
  }, [cameraPadding, centerCoordinate, mapReady, selectedStationId])

  const handleMapIdle = async () => {
    if (!onRegionChange || !mapRef.current) return

    try {
      const bounds = await mapRef.current.getVisibleBounds()

      if (!bounds || bounds.length < 2) return

      const [northEast, southWest] = bounds

      onRegionChange({
        north: northEast[1],
        east: northEast[0],
        south: southWest[1],
        west: southWest[0],
      })
    } catch (error) {
      console.error("Failed to get map bounds:", error)
    }
  }

  const handleStationPress = async (event: any) => {
    const feature = event.features?.[0]

    if (!feature) return

    if (feature.properties?.cluster === true) {
      try {
        const expansionZoom =
          await shapeSourceRef.current?.getClusterExpansionZoom(feature)

        const coordinates = feature.geometry?.coordinates

        if (
          typeof expansionZoom === "number" &&
          Array.isArray(coordinates) &&
          coordinates.length >= 2
        ) {
          cameraRef.current?.setCamera({
            centerCoordinate: coordinates,
            zoomLevel: expansionZoom,
            padding: cameraPadding,
            animationMode: "easeTo",
            animationDuration: 500,
          })
        }
      } catch (error) {
        console.error("Failed to expand station cluster:", error)
      }

      return
    }

    const stationId = Number(feature.properties?.stationId)

    if (Number.isFinite(stationId)) {
      onStationPress?.(stationId)
    }
  }

  return (
    <Mapbox.MapView
      ref={mapRef}
      style={{ flex: 1 }}
      styleURL={Mapbox.StyleURL.Street}
      scrollEnabled
      zoomEnabled
      rotateEnabled={false}
      attributionEnabled
      logoEnabled
      onDidFinishLoadingMap={() => setMapReady(true)}
      onMapIdle={handleMapIdle}
      // onCameraChanged={(state) => {
      //   console.log(
      //     `[Voltmap] Zoom: ${state.properties.zoom.toFixed(2)} | Estações encontradas: ${stationFeatures.features.length}`,
      //   )
      // }}
    >
      <Mapbox.Camera
        ref={cameraRef}
        centerCoordinate={[-51.9253, -14.235]}
        zoomLevel={3.3}
      />

      <Mapbox.Images
        images={{
          "charging-station": chargingStationImage,
          "charging-station-selected": chargingStationSelectedImage,
        }}
      />

      <Mapbox.ShapeSource
        ref={shapeSourceRef}
        id="stations-source"
        shape={stationFeatures}
        cluster
        clusterRadius={50}
        clusterMaxZoomLevel={17}
        onPress={handleStationPress}
      >
        <Mapbox.SymbolLayer
          id="stations-symbol-layer"
          minZoomLevel={6}
          style={{
            iconImage: [
              "case",
              [
                "==",
                ["get", "stationId"],
                selectedStationId ?? -1,
              ],
              "charging-station-selected",
              "charging-station",
            ],
            iconSize: 0.02,
            iconAnchor: "center",
            iconAllowOverlap: true,
            iconIgnorePlacement: true,
          }}
        />
      </Mapbox.ShapeSource>

      {centerCoordinate && (
        <Mapbox.MarkerView
          coordinate={centerCoordinate}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <MarkerContainer
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: "rgba(16, 16, 16, 0.65)",
              transform: [{ rotate: `${heading}deg` }],
            }}
          >
            <Ionicons
              name="navigate"
              size={24}
              color={Palette.surface}
            />
          </MarkerContainer>
        </Mapbox.MarkerView>
      )}
    </Mapbox.MapView>
  )
}
