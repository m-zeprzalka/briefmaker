"use client"

import { useSyncExternalStore } from "react"

/** Live `matchMedia` result; false during SSR. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener("change", cb)
      return () => mq.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

const noop = () => () => {}

/** False during SSR and hydration, true afterwards. For values that only exist in the browser. */
export function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
}
