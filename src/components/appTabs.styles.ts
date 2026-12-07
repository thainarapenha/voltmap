import styled from "styled-components/native"

import theme from "@/theme"

export const MenuContainer = styled.View<{ $bottomInset: number }>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 16px;
  padding-bottom: ${({ $bottomInset }) => Math.max($bottomInset, 12)}px;
  background-color: transparent;
`

export const Panel = styled.View`
  padding: 12px;
  border-radius: 24px;
  background-color: rgba(65, 64, 67, 0.72);
  border-color: rgba(232, 244, 242, 0.25);
  border-width: 1px;
  shadow-color: #101010;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.18;
  shadow-radius: 12px;
  elevation: 12;
`

export const SearchContainer = styled.View`
  height: 52px;
  flex-direction: row;
  align-items: center;
  padding-horizontal: 16px;
  border-radius: 16px;
  background-color: ${theme.colors.muted};
`

export const SearchIcon = styled.View`
  margin-right: 12px;
`

export const SearchInput = styled.TextInput`
  flex: 1;
  height: 100%;
  font-size: 16px;
  color: ${theme.colors.surface};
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
  background-color: ${theme.colors.muted};
`