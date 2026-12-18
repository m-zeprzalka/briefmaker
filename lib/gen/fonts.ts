"use client"

import { useEffect } from "react"
import { fontPairs } from "@/lib/gen/catalog"

/*
 * Fonts for the live preview. The curated families are self-hosted in /public/fonts
 * (see scripts/fonts.py); only a custom family typed in the Pro view comes from Google Fonts.
 */

const injected = new Set<string>()

function inject(href: string) {
  if (injected.has(href) || typeof document === "undefined") return
  injected.add(href)
  const link = document.createElement("link")
  link.rel = "stylesheet"
  link.href = href
  document.head.appendChild(link)
}

const curated = new Set<string>()
for (const p of fontPairs) {
  curated.add(p.display)
  curated.add(p.body)
  if (p.mono) curated.add(p.mono)
}

export const isCurated = (family: string) => curated.has(family)

/** Make the given families available: the local catalogue, plus Google Fonts for unknown names. */
export function useFamilies(families: (string | null | undefined)[]) {
  const key = [...new Set(families.filter(Boolean) as string[])].join("|")
  useEffect(() => {
    if (!key) return
    inject("/fonts/catalog.css")
    for (const f of key.split("|"))
      if (!curated.has(f))
        inject(
          `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.trim()).replace(/%20/g, "+")}&display=swap`
        )
  }, [key])
}

export const SAMPLE = "Zażółć gęślą jaźń"
export const SAMPLE_BODY =
  "Pchnąć w tę łódź jeża lub ośm skrzyń fig. 0123456789"

/** Family name of the lightweight specimen cut of a font: only the glyphs of the two sample lines. */
export const specimen = (family: string) => `${family} specimen`

/** Specimen cuts for the direction and pair pickers: a few kilobytes per family instead of the full files. */
export function useSpecimens(enabled = true) {
  useEffect(() => {
    if (enabled) inject("/fonts/specimen.css")
  }, [enabled])
}
