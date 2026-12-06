import { Ionicons } from "@expo/vector-icons"
import Mapbox from "@rnmapbox/maps"
import * as Location from "expo-location"
import { useEffect, useRef, useState } from "react"
import { StyleSheet } from "react-native"

import theme from "@/theme"
import { MarkerContainer } from "./VoltmapMap.styles"

export type VoltmapMapProps = {
  centerCoordinate?: [number, number]
}

const mapboxAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN

if (mapboxAccessToken) {
  Mapbox.setAccessToken(mapboxAccessToken)
}

export const VoltmapMap = ({ centerCoordinate }: VoltmapMapProps) => {
  const cameraRef = useRef<any>(null)
  const [heading, setHeading] = useState(0)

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
      style={styles.map}
      styleURL={Mapbox.StyleURL.Street}
      scrollEnabled
      zoomEnabled
      rotateEnabled
      attributionEnabled
      logoEnabled
    >
      <Mapbox.Camera
        ref={cameraRef}
        centerCoordinate={[-51.9253, -14.235]}
        zoomLevel={3.3}
      />

      {centerCoordinate && (
        <Mapbox.MarkerView
          coordinate={centerCoordinate}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <MarkerContainer
            style={{ transform: [{ rotate: `${heading}deg` }] }}
          >
            <Ionicons
              name="navigate"
              size={28}
              color={theme.colors.secondary}
              style={{
                textShadowColor: "rgba(19, 147, 115, 0.8)",
                textShadowOffset: { width: 0, height: 0 },
                textShadowRadius: 12,
              }}
            />
          </MarkerContainer>
        </Mapbox.MarkerView>
      )}
    </Mapbox.MapView>
  )
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
})
