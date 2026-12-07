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
  background-color: rgba(65, 64, 67, 0.72);
  border-width: 1px;
  border-color: rgba(232, 244, 242, 0.25);
  shadow-color: #101010;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.18;
  shadow-radius: 12px;
  elevation: 12;
`

export const SearchButton = styled(LocateButton)``
export const SaveButton = styled(LocateButton)``