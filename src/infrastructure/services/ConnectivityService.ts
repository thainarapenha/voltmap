export type ConnectivityListener = (
  isInternetReachable: boolean | null
) => void

export interface ConnectivityService {
  getInternetReachability(): Promise<boolean>
  subscribe(listener: ConnectivityListener): () => void
}
