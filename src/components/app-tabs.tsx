import { Tabs, useRouter } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"

function AppTabBar({ state }: any) {
  const insets = useSafeAreaInsets()
  const router = useRouter()

  const currentRoute = state.routes[state.index]

  if (
    currentRoute?.params?.stationSheetOpen ||
    currentRoute?.name === "favorites"
  ) {
    return null
  }

  return null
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
