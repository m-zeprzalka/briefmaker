"use client"

import { useEffect, useRef, useState } from "react"

/** Renders children at a fixed virtual width and scales them down to the available width. */
export function Scaled({
  width,
  children,
  className,
}: {
  width: number
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) =>
      setScale(Math.min(1, e.contentRect.width / width))
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={ref} className={className}>
      {scale > 0 && (
        <div style={{ zoom: scale, width, marginInline: "auto" }}>
          {children}
        </div>
      )}
    </div>
  )
}
