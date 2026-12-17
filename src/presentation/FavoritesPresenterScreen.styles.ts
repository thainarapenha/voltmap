import styled from "styled-components/native"
import { SafeAreaView } from "react-native-safe-area-context"

import theme from "@/theme"

export const Screen = styled(SafeAreaView)`
  flex: 1;
  background-color: ${theme.colors.background};
`

export const Header = styled.View`
  flex-direction: row;
  align-items: center;
  padding-left: 6%;
  padding-top: 12%;
`

export const ScreenTitle = styled.Text`
  font-size: 24px;
  font-weight: 700;
  padding-left: 14px;
  color: ${theme.colors.text};
`

export const FavoriteContent = styled.ScrollView`
  flex: 1;
`

export const EmptyContainer = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 32px;
`

export const EmptyIcon = styled.View`
  width: 76px;
  height: 76px;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  border-radius: 38px;
  background-color: ${theme.colors.muted};
`

export const EmptyTitle = styled.Text`
  margin-bottom: 8px;
  color: ${theme.colors.text};
  font-size: 18px;
  font-weight: 700;
  text-align: center;
`

export const EmptyDescription = styled.Text`
  color: ${theme.colors.text};
  font-size: 14px;
  line-height: 21px;
  text-align: center;
  opacity: 0.65;
`
