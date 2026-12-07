import { Ionicons } from "@expo/vector-icons"
import { Pressable } from "react-native"

import type { Station } from "@/domain/entities/station"

import theme from "@/theme"

import {
  Address,
  FavoriteCard,
  FavoriteHeader,
  FavoriteName,
  RemoveButton,
  StatusBadge,
  StatusDot,
  StatusText,
} from "./FavoriteStationCard.styles"

type FavoriteStationCardProps = {
  station: Station
  removing: boolean
  onRemove: (stationId: number) => void
  onSelect: (stationId: number) => void
}

const available = (value: string | number | undefined | null) =>
  value !== undefined && value !== null && String(value).trim() !== ""

const formatAddress = (station: Station) => {
  const address = station.AddressInfo

  if (!address) return "Endereço indisponível"

  return [
    address.AddressLine1,
    address.AddressLine2,
    address.Town,
    address.StateOrProvince,
  ]
    .filter((value) => available(value))
    .join(", ") || "Endereço indisponível"
}

export const FavoriteStationCard = ({
  station,
  removing,
  onRemove,
  onSelect,
}: FavoriteStationCardProps) => {
  const isOperational = station.StatusType?.IsOperational ?? null

  const status =
    station.StatusType?.Title ??
    (isOperational === true
      ? "Em funcionamento"
      : isOperational === false
        ? "Fora de operação"
        : "Status indisponível")

  return (
    <Pressable
      onPress={() => onSelect(station.ID)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${station.AddressInfo?.Title ?? "estação de recarga"} no mapa`}
    >
      <FavoriteCard>
        <FavoriteHeader>
          <FavoriteName>
            {station.AddressInfo?.Title ?? "Estação de recarga"}
          </FavoriteName>

          <RemoveButton
            onPress={(event) => {
              event.stopPropagation()
              onRemove(station.ID)
            }}
            disabled={removing}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Remover dos favoritos"
          >
            <Ionicons
              name="bookmark"
              size={21}
              color={theme.colors.text}
            />
          </RemoveButton>
        </FavoriteHeader>

        <Address>{formatAddress(station)}</Address>

        <StatusBadge>
          <StatusDot $isOperational={isOperational} />
          <StatusText>{status}</StatusText>
        </StatusBadge>
      </FavoriteCard>
    </Pressable>
  )
}
