import { useEffect, useState } from "react"
import { Alert, Pressable, useWindowDimensions } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Ionicons } from "@expo/vector-icons"

import type { Station, StationConnection } from "@/domain/entities/station"

import {
  addFavorite,
  isFavorite,
  removeFavorite,
} from "@/infrastructure/storage/favoritesStorage"

import theme from "@/theme"

import {
  Address,
  CloseButton,
  ConnectorCard,
  Content,
  DetailLabel,
  DetailRow,
  DetailValue,
  Handle,
  HeaderActions,
  HeaderDivider,
  HeaderRow,
  HeaderTitle,
  Section,
  SectionTitle,
  Sheet,
  SheetHeader,
  StatusBadge,
  StatusDot,
  StatusText
} from "./StationBottomSheet.styles"

type StationBottomSheetProps = {
  station: Station
  onClose: () => void
  onExpandChange: (expanded: boolean) => void
}

const COLLAPSED_VISIBLE_HEIGHT = 180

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
    address.Postcode,
  ]
    .filter((value) => available(value))
    .join(", ") || "Endereço indisponível"
}

const formatConnection = (connection: StationConnection) => {
  const title = connection.ConnectionType?.Title ?? "Conector não informado"
  const power = available(connection.PowerKW) ? `${connection.PowerKW} kW` : null
  const quantity = available(connection.Quantity)
    ? `${connection.Quantity} unidade(s)`
    : null
  const status = connection.StatusType?.Title

  return { title, power, quantity, status }
}

export const StationBottomSheet = ({
  station,
  onClose,
  onExpandChange,
}: StationBottomSheetProps) => {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()

  const [favorite, setFavorite] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  const sheetHeight = Math.max(
    Math.min(height - insets.top, height * (2 / 3)),
    1
  )

  const collapsedPosition = Math.max(
    sheetHeight - COLLAPSED_VISIBLE_HEIGHT,
    0
  )

  const translateY = useSharedValue(collapsedPosition)
  const startPosition = useSharedValue(collapsedPosition)

  useEffect(() => {
    translateY.value = withTiming(collapsedPosition, {
      duration: 260,
    })
    startPosition.value = collapsedPosition
  }, [collapsedPosition, translateY, startPosition])

  useEffect(() => {
    let active = true

    setFavorite(false)

    const loadFavorite = async () => {
      const result = await isFavorite(station.ID)

      if (active) {
        setFavorite(result)
      }
    }

    loadFavorite()

    return () => {
      active = false
    }
  }, [station.ID])

  const handleToggleFavorite = async () => {
    if (favoriteLoading) return

    setFavoriteLoading(true)

    try {
      if (favorite) {
        await removeFavorite(station.ID)
        setFavorite(false)
      } else {
        await addFavorite(station)
        setFavorite(true)
      }
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível atualizar seus favoritos. Tente novamente."
      )
    } finally {
      setFavoriteLoading(false)
    }
  }

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      startPosition.value = translateY.value
    })
    .onUpdate((event) => {
      translateY.value = Math.max(
        0,
        Math.min(
          collapsedPosition,
          startPosition.value + event.translationY
        )
      )
    })
    .onEnd(() => {
      const expanded = translateY.value < collapsedPosition / 2
      const target = expanded ? 0 : collapsedPosition

      translateY.value = withTiming(target, {
        duration: 260,
      })

      runOnJS(onExpandChange)(expanded)
    })

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  const close = () => {
    translateY.value = withTiming(sheetHeight, { duration: 220 }, (finished) => {
      if (finished) {
        runOnJS(onExpandChange)(false)
        runOnJS(onClose)()
      }
    })
  }

  const isOperational = station.StatusType?.IsOperational ?? null
  const status = station.StatusType?.Title ??
    (isOperational === true
      ? "Em funcionamento"
      : isOperational === false
        ? "Fora de operação"
        : "Status indisponível")

  const connections = station.Connections ?? []

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        {
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          justifyContent: "flex-end",
        },
        animatedStyle,
      ]}
    >
      <Sheet $height={sheetHeight}>
        <GestureDetector gesture={panGesture}>
          <SheetHeader>
            <Handle />

            <HeaderRow>
              <HeaderTitle numberOfLines={2}>
                {station.AddressInfo?.Title ?? "Estação de recarga"}
              </HeaderTitle>

                <HeaderActions>
                  <Pressable
                    onPress={handleToggleFavorite}
                    disabled={favoriteLoading}
                    accessibilityRole="button"
                    accessibilityLabel={
                      favorite ? "Remover dos salvos" : "Salvar estação"
                    }
                    accessibilityState={{
                      selected: favorite,
                      disabled: favoriteLoading,
                    }}
                  >
                    <Ionicons
                      name={favorite ? "bookmark" : "bookmark-outline"}
                      size={22}
                      color={theme.colors.text}
                    />
                  </Pressable>

                  <CloseButton
                    onPress={close}
                    accessibilityRole="button"
                    accessibilityLabel="Fechar detalhes"
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color={theme.colors.text}
                    />
                  </CloseButton>
                </HeaderActions>
            </HeaderRow>

            <HeaderDivider />
          </SheetHeader>
        </GestureDetector>

        <Content>
          <Address>{formatAddress(station)}</Address>

          <StatusBadge $isOperational={isOperational}>
            <StatusDot $isOperational={isOperational} />
            <StatusText>{status}</StatusText>
          </StatusBadge>

          <Section>
            <SectionTitle>Informações</SectionTitle>

            {available(station.OperatorInfo?.Title) && (
              <DetailRow>
                <DetailLabel>Operador</DetailLabel>
                <DetailValue>{station.OperatorInfo?.Title}</DetailValue>
              </DetailRow>
            )}

            {available(station.NumberOfPoints) && (
              <DetailRow>
                <DetailLabel>Pontos</DetailLabel>
                <DetailValue>{station.NumberOfPoints}</DetailValue>
              </DetailRow>
            )}

            {available(station.UsageCost) && (
              <DetailRow>
                <DetailLabel>Custo</DetailLabel>
                <DetailValue>{station.UsageCost}</DetailValue>
              </DetailRow>
            )}

            {available(station.AddressInfo?.ContactTelephone1) && (
              <DetailRow>
                <DetailLabel>Telefone</DetailLabel>
                <DetailValue>
                  {station.AddressInfo?.ContactTelephone1}
                </DetailValue>
              </DetailRow>
            )}
          </Section>

          {connections.length > 0 && (
            <Section>
              <SectionTitle>Conectores</SectionTitle>

              {connections.map((connection, index) => {
                const details = formatConnection(connection)

                return (
                  <ConnectorCard
                    key={connection.ID ?? `${details.title}-${index}`}
                  >
                    <DetailValue>{details.title}</DetailValue>

                    {details.power && (
                      <DetailRow>
                        <DetailLabel>Potência</DetailLabel>
                        <DetailValue>{details.power}</DetailValue>
                      </DetailRow>
                    )}

                    {details.quantity && (
                      <DetailRow>
                        <DetailLabel>Quantidade</DetailLabel>
                        <DetailValue>{details.quantity}</DetailValue>
                      </DetailRow>
                    )}

                    {details.status && (
                      <DetailRow>
                        <DetailLabel>Status</DetailLabel>
                        <DetailValue>{details.status}</DetailValue>
                      </DetailRow>
                    )}
                  </ConnectorCard>
                )
              })}
            </Section>
          )}

          {(available(station.GeneralComments) ||
            available(station.AddressInfo?.AccessComments)) && (
            <Section>
              <SectionTitle>Observações</SectionTitle>

              {available(station.GeneralComments) && (
                <DetailValue>{station.GeneralComments}</DetailValue>
              )}

              {available(station.AddressInfo?.AccessComments) && (
                <DetailRow>
                  <DetailLabel>Acesso</DetailLabel>
                  <DetailValue>
                    {station.AddressInfo?.AccessComments}
                  </DetailValue>
                </DetailRow>
              )}
            </Section>
          )}
        </Content>
      </Sheet>
    </Animated.View>
  )
}
