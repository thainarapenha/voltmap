import styled from "styled-components/native"

import theme from "@/theme"

export const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`

export const MapContainer = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`

export const LocateButton = styled.TouchableOpacity`
  position: absolute;
  right: 16px;
  width: 52px;
  height: 52px;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  background-color: ${theme.colors.surface};
  elevation: 6;
`
