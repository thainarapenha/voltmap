import theme from "@/theme"
import styled from "styled-components/native"

export const MenuContainer = styled.View<{ $bottomInset: number }>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 0;
  padding-bottom: ${({ $bottomInset }) => $bottomInset}px;
  background-color: ${theme.colors.text};
`

export const Panel = styled.View`
  padding: 0;
  border-radius: 0;
  background-color: ${theme.colors.text};
`

export const ActionsRow = styled.View`
  flex-direction: row;
  margin-top: 0;
  gap: 0;
`

export const ActionButton = styled.TouchableOpacity`
  flex: 1;
  height: 64px;
  align-items: center;
  justify-content: center;
  border-radius: 0;
  background-color: ${theme.colors.background};
`