import { Ionicons } from "@expo/vector-icons"
import { StatusBar } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { VoltraMap } from "@/components/VoltraMap"

import {
  Container,
  LocateButton,
  MapContainer,
} from "./HomePresenterScreen.styles"

import theme from "@/theme"

export type HomePresenterScreenProps = {
  onLocateMePress?: () => void
}

export const HomePresenterScreen = ({
  onLocateMePress,
}: HomePresenterScreenProps) => {
  const insets = useSafeAreaInsets()

  return (
    <Container>
      <StatusBar barStyle="light-content" />

      <MapContainer>
        <VoltraMap />
      </MapContainer>

      <LocateButton
        activeOpacity={0.8}
        onPress={onLocateMePress}
        accessibilityRole="button"
        accessibilityLabel="Centralizar na minha localização"
        style={{ bottom: insets.bottom + 12 }}
      >
        <Ionicons name="navigate" size={22} color={theme.colors.text} />
      </LocateButton>
    </Container>
  )
}
