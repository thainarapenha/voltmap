import { useLocalSearchParams } from "expo-router"

import { HomePresenterScreen } from "@/presentation/HomePresenterScreen"

export default function HomeRoute() {
  const { favoriteStationId } = useLocalSearchParams<{
    favoriteStationId?: string
  }>()

  return (
    <HomePresenterScreen
      favoriteStationId={favoriteStationId}
    />
  )
}