import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Palette } from "@/theme"

import {
  Banner,
  BannerLabel,
} from "./ConnectionStatusBanner.styles"

export type ConnectionStatusBannerProps = {
  connectivityStatus: "checking" | "offline" | "online" | "restored"
  hasApiError: boolean
}

export const ConnectionStatusBanner = ({
  connectivityStatus,
  hasApiError,
}: ConnectionStatusBannerProps) => {
  const insets = useSafeAreaInsets()

  const isOffline = connectivityStatus === "offline"
  const isRestored = connectivityStatus === "restored"

  if (isOffline) {
    return (
      <Banner
        topInset={insets.top}
        tone="error"
        accessibilityRole="alert"
      >
        <Ionicons name="cloud-offline-outline" size={18} color={Palette.surface} />
        <BannerLabel>Sem conexão com a internet</BannerLabel>
      </Banner>
    )
  }

  if (isRestored) {
    return (
      <Banner
        topInset={insets.top}
        tone="success"
        accessibilityRole="text"
      >
        <Ionicons name="checkmark-circle-outline" size={18} color={Palette.surface} />
        <BannerLabel>Conexão restabelecida</BannerLabel>
      </Banner>
    )
  }

  if (hasApiError) {
    return (
      <Banner
        topInset={insets.top}
        tone="error"
        accessibilityRole="alert"
      >
        <Ionicons name="warning-outline" size={18} color={Palette.surface} />
        <BannerLabel>Não foi possível carregar as estações</BannerLabel>
      </Banner>
    )
  }

  return null
}
