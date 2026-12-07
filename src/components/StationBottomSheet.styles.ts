import styled from "styled-components/native"

import theme from "@/theme"

export const Sheet = styled.View<{ $height: number }>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: ${({ $height }) => $height}px;
  overflow: hidden;

  border-top-left-radius: 16px;
  border-top-right-radius: 16px;

  background-color: ${theme.colors.background};
  shadow-color: ${theme.colors.text};
  shadow-offset: 0px -4px;
  shadow-opacity: 0.24;
  shadow-radius: 16px;
  elevation: 18;
`

export const SheetHeader = styled.View`
  align-items: center;
  padding: 12px 20px 8px;
`

export const Handle = styled.View`
  width: 42px;
  height: 5px;
  margin-bottom: 8px;
  border-radius: 3px;
  background-color: ${theme.colors.text};
  opacity: 0.45;
`

export const HeaderDivider = styled.View`
  width: 100%;
  height: 1px;
  margin-top: 8px;
  background-color: ${theme.colors.muted};
`

export const HeaderRow = styled.View`
  width: 100%;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`

export const HeaderTitle = styled.Text`
  flex: 1;
  margin-right: 12px;
  color: ${theme.colors.text};
  font-size: 20px;
  font-weight: 700;
`

export const HeaderActions = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 16px;
`

export const CloseButton = styled.TouchableOpacity`
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  border-radius: 20px;
  background-color: ${theme.colors.muted};
`

export const Content = styled.ScrollView.attrs({
  contentContainerStyle: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 36,
  },
  showsVerticalScrollIndicator: false,
})`
  flex: 1;
`

export const Address = styled.Text`
  margin-bottom: 16px;
  color: ${theme.colors.text};
  font-size: 14px;
  line-height: 20px;
  opacity: 0.72;
`

export const StatusBadge = styled.View<{ $isOperational: boolean | null }>`
  align-self: flex-start;
  flex-direction: row;
  align-items: center;
  margin-bottom: 20px;
  padding: 8px 12px;
  border-radius: 14px;
  background-color: ${({ $isOperational }) =>
    $isOperational === true ? theme.colors.primary : theme.colors.muted};
  opacity: 0.9;
`

export const StatusDot = styled.View<{ $isOperational: boolean | null }>`
  width: 8px;
  height: 8px;
  margin-right: 8px;
  border-radius: 4px;
  background-color: ${({ $isOperational }) =>
    $isOperational === true ? theme.colors.secondary : theme.colors.text};
`

export const StatusText = styled.Text`
  color: ${theme.colors.text};
  font-size: 13px;
  font-weight: 600;
`

export const Section = styled.View`
  margin-bottom: 20px;
`

export const SectionTitle = styled.Text`
  margin-bottom: 10px;
  color: ${theme.colors.text};
  font-size: 16px;
  font-weight: 700;
`

export const DetailRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  margin-bottom: 8px;
`

export const DetailLabel = styled.Text`
  width: 118px;
  color: ${theme.colors.text};
  font-size: 14px;
  opacity: 0.58;
`

export const DetailValue = styled.Text`
  flex: 1;
  color: ${theme.colors.text};
  font-size: 14px;
  line-height: 20px;
`

export const ConnectorCard = styled.View`
  margin-bottom: 8px;
  padding: 12px;
  border-radius: 14px;
  background-color: ${theme.colors.muted};
`
