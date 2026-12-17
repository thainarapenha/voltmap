import { useEffect, useRef, useState } from "react"

import { dependencies } from "./composition"

export type ConnectivityState =
  | { status: "checking" }
  | { status: "offline" }
  | { status: "online" }
  | { status: "restored" }

const RESTORED_MESSAGE_DURATION = 4000

export const useConnectivityController = () => {
  const previousReachabilityRef = useRef<boolean | null>(null)
  const restoredTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const renderedStateRef = useRef<ConnectivityState>({ status: "checking" })
  const [state, setState] = useState<ConnectivityState>({
    status: "checking",
  })

  useEffect(() => {
    let active = true

    const updateState = (isInternetReachable: boolean | null) => {
      if (!active) return
      if (isInternetReachable === null) return

      const wasOffline = previousReachabilityRef.current === false
      previousReachabilityRef.current = isInternetReachable

      if (!isInternetReachable) {
        if (restoredTimeoutRef.current) {
          clearTimeout(restoredTimeoutRef.current)
          restoredTimeoutRef.current = null
        }

        if (renderedStateRef.current.status !== "offline") {
          renderedStateRef.current = { status: "offline" }
          setState({ status: "offline" })
        }
        return
      }

      if (renderedStateRef.current.status === "restored") return

      if (!wasOffline) {
        if (renderedStateRef.current.status !== "online") {
          renderedStateRef.current = { status: "online" }
          setState({ status: "online" })
        }
        return
      }

      renderedStateRef.current = { status: "restored" }
      setState({ status: "restored" })
      restoredTimeoutRef.current = setTimeout(() => {
        if (active) {
          renderedStateRef.current = { status: "online" }
          setState({ status: "online" })
        }
        restoredTimeoutRef.current = null
      }, RESTORED_MESSAGE_DURATION)
    }

    const unsubscribe = dependencies.connectivityService.subscribe(
      updateState
    )

    void dependencies.connectivityService
      .getInternetReachability()
      .then((isInternetReachable) => {
        if (previousReachabilityRef.current === null) {
          updateState(isInternetReachable)
        }
      })
      .catch(() => {
        if (previousReachabilityRef.current === null) {
          updateState(false)
        }
      })

    return () => {
      active = false
      unsubscribe()
      if (restoredTimeoutRef.current) {
        clearTimeout(restoredTimeoutRef.current)
      }
    }
  }, [])

  return state
}
