import NetInfo from "@react-native-community/netinfo"

import type {
  ConnectivityListener,
  ConnectivityService,
} from "@/infrastructure/services/ConnectivityService"

export class NetInfoConnectivityService implements ConnectivityService {
  async getInternetReachability(): Promise<boolean> {
    const state = await NetInfo.fetch()

    return state.isInternetReachable === true
  }

  subscribe(listener: ConnectivityListener): () => void {
    return NetInfo.addEventListener((state) => {
      listener(state.isInternetReachable)
    })
  }
}
