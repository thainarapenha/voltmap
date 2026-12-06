import { useEffect, useMemo, useRef, useState } from "react"

import { Ionicons } from "@expo/vector-icons"
import * as Location from "expo-location"

import Mapbox from "@rnmapbox/maps"

import type { Station } from "@/domain/entities/station"

import { MarkerContainer } from "./VoltmapMap.styles"

import chargingStationImage from "../assets/icons/charging-station.png"

import theme from "@/theme"

export type VoltmapMapProps = {
  centerCoordinate?: [number, number]
  stations?: Station[]
}

const mapboxAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN

if (mapboxAccessToken) {
  Mapbox.setAccessToken(mapboxAccessToken)
}

export const VoltmapMap = ({
  centerCoordinate,
  stations = [],
}: VoltmapMapProps) => {
  const cameraRef = useRef<any>(null)

  const [heading, setHeading] = useState(0)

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
    let subscription: { remove: () => void } | undefined
    let mounted = true

    Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
      if (!mounted) return

      setHeading(trueHeading >= 0 ? trueHeading : magHeading)
    })
      .then((watcher) => {
        if (mounted) {
          subscription = watcher
        } else {
          watcher.remove()
        }
      })
      .catch(() => {})

    return () => {
      mounted = false
      subscription?.remove()
    }
  }, [])

  useEffect(() => {
    if (!centerCoordinate) return

    cameraRef.current?.setCamera({
      centerCoordinate,
      zoomLevel: 15,
      animationMode: "moveTo",
      animationDuration: 0,
    })
  }, [centerCoordinate])

  return (
    <Mapbox.MapView
      style={{ flex: 1 }}
      styleURL={Mapbox.StyleURL.Street}
      scrollEnabled
      zoomEnabled
      rotateEnabled={false}
      attributionEnabled
      logoEnabled
    >
      <Mapbox.Camera
        ref={cameraRef}
        centerCoordinate={[-51.9253, -14.235]}
        zoomLevel={3.3}
      />

      <Mapbox.Images
        images={{
          "charging-station": chargingStationImage,
        }}
      />

      <Mapbox.ShapeSource
        id="stations-source"
        shape={stationFeatures}
        cluster
        clusterRadius={50}
        clusterMaxZoomLevel={20}
      >
        <Mapbox.SymbolLayer
          id="stations-symbol-layer"
          style={{
            iconImage: "charging-station",
            iconSize: 0.02,
            iconAnchor: "center",
            iconAllowOverlap: false,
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
              backgroundColor: "rgba(90, 90, 90, 0.65)",
              transform: [{ rotate: `${heading}deg` }],
            }}
          >
            <Ionicons
              name="navigate"
              size={24}
              color={theme.colors.text}
            />
          </MarkerContainer>
        </Mapbox.MarkerView>
      )}
    </Mapbox.MapView>
  )
}
