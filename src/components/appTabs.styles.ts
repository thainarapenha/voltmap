import styled from "styled-components/native"

import theme from "@/theme"

export const MenuContainer = styled.View<{ $bottomInset: number }>`
  padding: 12px 16px;
  padding-bottom: ${({ $bottomInset }) => Math.max($bottomInset, 12)}px;
  background-color: ${theme.colors.background};
`

export const Panel = styled.View`
  padding: 12px;
  border-radius: 24px;
  background-color: ${theme.colors.surface};
  elevation: 8;
`

export const SearchContainer = styled.View`
  height: 52px;
  flex-direction: row;
  align-items: center;
  padding-horizontal: 16px;
  border-radius: 16px;
  background-color: ${theme.colors.background};
`

export const SearchIcon = styled.View`
  margin-right: 12px;
`

export const SearchInput = styled.TextInput`
  flex: 1;
  height: 100%;
  font-size: 16px;
  color: ${theme.colors.text};
`

export const ActionsRow = styled.View`
  flex-direction: row;
  margin-top: 12px;
  gap: 12px;
`

export const ActionButton = styled.TouchableOpacity`
  flex: 1;
  height: 48px;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background-color: ${theme.colors.background};
`
