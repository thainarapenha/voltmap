import styled from "styled-components/native"

import theme from "@/theme"

export const Address = styled.Text`
  margin-top: 8px;
  margin-bottom: 14px;
  color: ${theme.colors.text};
  font-size: 13px;
  line-height: 19px;
  opacity: 0.7;
`

export const FavoriteCard = styled.View`
  margin-bottom: 14px;
  padding: 16px;
  border-radius: 16px;
  background-color: ${theme.colors.muted};
`

export const FavoriteHeader = styled.View`
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
`

export const FavoriteName = styled.Text`
  flex: 1;
  margin-right: 12px;
  color: ${theme.colors.text};
  font-size: 16px;
  font-weight: 700;
`

export const RemoveButton = styled.TouchableOpacity`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
`

export const StatusBadge = styled.View`
  align-self: flex-start;
  flex-direction: row;
  align-items: center;
  padding: 7px 10px;
  border-radius: 12px;
  background-color: ${theme.colors.background};
`

export const StatusDot = styled.View<{
  $isOperational: boolean | null
}>`
  width: 7px;
  height: 7px;
  margin-right: 7px;
  border-radius: 4px;
  background-color: ${({ $isOperational }) =>
    $isOperational === true
      ? theme.colors.secondary
      : theme.colors.text};
`

export const StatusText = styled.Text`
  color: ${theme.colors.text};
  font-size: 12px;
  font-weight: 600;
`