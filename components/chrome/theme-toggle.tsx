"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useIsClient } from "@/lib/use-media-query"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const client = useIsClient()
  const dark = !client || resolvedTheme !== "light"
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className="relative size-10 rounded-full border border-line-strong"
      aria-label={dark ? "Włącz jasny motyw" : "Włącz ciemny motyw"}
      title={dark ? "Jasny motyw" : "Ciemny motyw"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <SunIcon className="scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0" />
      <MoonIcon className="absolute scale-100 rotate-0 transition-transform duration-300 dark:scale-0 dark:-rotate-90" />
    </Button>
  )
}
