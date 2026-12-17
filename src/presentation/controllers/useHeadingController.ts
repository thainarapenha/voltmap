import { useEffect, useState } from "react"

import { dependencies } from "./composition"

export const useHeadingController = () => {
  const [heading, setHeading] = useState(0)

  useEffect(() => {
    let mounted = true
    let removeHeadingWatch: (() => void) | undefined

    dependencies.locationService
      .watchHeading((nextHeading) => {
        if (mounted) setHeading(nextHeading)
      })
      .then((remove) => {
        if (mounted) {
          removeHeadingWatch = remove
        } else {
          remove()
        }
      })
      .catch(() => {})

    return () => {
      mounted = false
      removeHeadingWatch?.()
    }
  }, [])

  return heading
}
