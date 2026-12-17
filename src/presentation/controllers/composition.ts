import { AddFavorite } from "@/application/use-cases/favorites/AddFavorite"
import { GetFavorites } from "@/application/use-cases/favorites/GetFavorites"
import { IsFavorite } from "@/application/use-cases/favorites/IsFavorite"
import { RemoveFavorite } from "@/application/use-cases/favorites/RemoveFavorite"
import { FindStationsByBounds } from "@/application/use-cases/stations/FindStationsByBounds"
import { GetUserLocation } from "@/application/use-cases/location/GetUserLocation"
import { FavoriteLocalDataSource } from "@/infrastructure/data/local/FavoriteLocalDataSource"
import { StationRemoteDataSource } from "@/infrastructure/data/remote/StationRemoteDataSource"
import { FavoriteRepositoryImpl } from "@/infrastructure/repositories/FavoriteRepository"
import { StationRepositoryImpl } from "@/infrastructure/repositories/StationRepository"
import { ExpoLocationService } from "@/infrastructure/services/ExpoLocationService"
import { NetInfoConnectivityService } from "@/infrastructure/services/NetInfoConnectivityService"

const stationRepository = new StationRepositoryImpl(
  new StationRemoteDataSource()
)
const favoriteRepository = new FavoriteRepositoryImpl(
  new FavoriteLocalDataSource()
)
const locationService = new ExpoLocationService()
const connectivityService = new NetInfoConnectivityService()

export const dependencies = {
  findStationsByBounds: new FindStationsByBounds(stationRepository),
  getFavorites: new GetFavorites(favoriteRepository),
  addFavorite: new AddFavorite(favoriteRepository),
  removeFavorite: new RemoveFavorite(favoriteRepository),
  isFavorite: new IsFavorite(favoriteRepository),
  locationService,
  getUserLocation: new GetUserLocation(locationService),
  connectivityService,
}
