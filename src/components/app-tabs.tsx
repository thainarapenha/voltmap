import { Ionicons } from "@expo/vector-icons"
import { Tabs } from "expo-router"
import { useState } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
  ActionButton,
  ActionsRow,
  MenuContainer,
  Panel,
  SearchContainer,
  SearchIcon,
  SearchInput,
} from "./appTabs.styles"

function AppTabBar({ navigation, state }: any) {
  const insets = useSafeAreaInsets()
  const [searchValue, setSearchValue] = useState("")

  if (state.routes[state.index]?.params?.stationSheetOpen) {
    return null
  }

  return (
    <MenuContainer $bottomInset={insets.bottom}>
      <Panel>
        <SearchContainer>
          <SearchIcon>
            <Ionicons name="search-outline" size={22} color="#E8F4F2" />
          </SearchIcon>

          <SearchInput
            value={searchValue}
            onChangeText={setSearchValue}
            placeholder="Buscar estação de recarga"
            placeholderTextColor="rgba(232, 244, 242, 0.55)"
            returnKeyType="search"
            selectionColor="#139373"
            autoCorrect={false}
          />
        </SearchContainer>

        <ActionsRow>
          <ActionButton
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Filtros"
          >
            <Ionicons name="options-outline" size={23} color="#E8F4F2" />
          </ActionButton>

          <ActionButton
            activeOpacity={0.8}
            onPress={() => navigation.navigate("favorites")}
            accessibilityRole="button"
            accessibilityLabel="Favoritos"
          >
            <Ionicons name="bookmark-outline" size={22} color="#E8F4F2" />
          </ActionButton>

          <ActionButton
            activeOpacity={0.8}
            onPress={() => navigation.navigate("profile")}
            accessibilityRole="button"
            accessibilityLabel="Perfil"
          >
            <Ionicons
              name="person-circle-outline"
              size={25}
              color="#E8F4F2"
            />
          </ActionButton>
        </ActionsRow>
      </Panel>
    </MenuContainer>
  )
}

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <AppTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="profile" />
    </Tabs>
  )
}
