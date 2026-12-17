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

export const LocationGate = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background-color: ${theme.colors.background};
`

export const LocationGateTitle = styled.Text`
  margin-top: 20px;
  color: ${theme.colors.text};
  font-size: 22px;
  font-weight: 700;
  text-align: center;
`

export const LocationGateMessage = styled.Text`
  max-width: 360px;
  margin-top: 12px;
  color: ${theme.colors.text};
  font-size: 16px;
  line-height: 24px;
  text-align: center;
`

export const LocationGateAction = styled.TouchableOpacity`
  min-width: 220px;
  margin-top: 28px;
  padding: 15px 24px;
  align-items: center;
  border-radius: 14px;
  background-color: ${theme.colors.primary};
`

export const LocationGateActionLabel = styled.Text`
  color: ${theme.colors.text};
  font-size: 16px;
  font-weight: 700;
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

export const SearchPanel = styled.View`
  position: absolute;
  top: 0;
  left: 16px;
  right: 16px;
  z-index: 20;
  background-color: ${theme.colors.background};
  border-radius: 16px;
  overflow: hidden;
  elevation: 12;
`

export const SearchInputRow = styled.View`
  height: 52px;
  flex-direction: row;
  align-items: center;
  padding-horizontal: 16px;
  background-color: ${theme.colors.muted};
`

export const SearchInput = styled.TextInput`
  flex: 1;
  height: 100%;
  margin-left: 12px;
  font-size: 16px;
  color: ${theme.colors.surface};
`

export const SearchCloseButton = styled.TouchableOpacity`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
`
