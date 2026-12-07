import styled from "styled-components/native"

import theme from "@/theme"

export const MarkerContainer = styled.View`
  align-items: center;
  justify-content: center;
`

export const StationMarker = styled.View`
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background-color: ${theme.colors.primary};
  border-width: 2px;
  border-color: ${theme.colors.surface};
  align-items: center;
  justify-content: center;
  elevation: 5;
`