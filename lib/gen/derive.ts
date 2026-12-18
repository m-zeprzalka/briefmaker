import { pairById, type FontKind } from "@/lib/gen/catalog"
import {
  bestOn,
  contrast,
  ensureContrast,
  hexToOklch,
  normalizeHex,
  oklchToHex,
} from "@/lib/gen/color"
import type { Project } from "@/lib/gen/model"

export type Mode = "light" | "dark"

export type ModeColors = {
  neutral: string
  surface: string
  surfaceRaised: string
  outline: string
  outlineStrong: string
  onSurface: string
  onSurfaceMuted: string
  primary: string
  onPrimary: string
  link: string
  error: string
}

export type Palette = {
  /** First entry is the default theme. */
  modes: Mode[]
  light?: ModeColors
  dark?: ModeColors
  tertiary: string
  onTertiary: string
}

export type TypeLevel = {
  family: string
  size: number
  weight: number
  lineHeight: number
  tracking: number
}

export type LevelName =
  | "headline-display"
  | "headline-lg"
  | "headline-md"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "label-md"
  | "label-sm"

export type Tokens = {
  palette: Palette
  fonts: {
    display: string
    body: string
    mono: string | null
    displayKind: FontKind
  }
  type: Record<LevelName, TypeLevel>
  /** Smaller headline sizes for phones (the `sm` group in DESIGN.md). */
  typeSm: Pick<
    Record<LevelName, TypeLevel>,
    "headline-display" | "headline-lg" | "headline-md"
  >
  spacing: {
    xs: number
    sm: number
    md: number
    lg: number
    xl: number
    "2xl": number
    gutter: number
    margin: number
    section: number
    sectionSm: number
    container: number
  }
  rounded: {
    none: number
    sm: number
    md: number
    lg: number
    full: number
    button: number
    card: number
    input: number
  }
  motion: null | Record<
    "state-change" | "surface-enter" | "surface-exit",
    { duration: number; delay: number; easing: string }
  >
  shadow: string
  /** Text contrast the project commits to. */
  target: number
}

const INK = "#0B0B0A"

export const minContrast = (p: Project) => (p.a11y === "AAA" ? 7 : 4.5)

/** Ink for text on a filled shape: white when it is readable, otherwise dark. */
export function onFill(fill: string, target: number): string {
  for (const ink of ["#FFFFFF", INK, "#000000"])
    if (contrast(ink, fill) >= target) return ink
  return bestOn(fill, "#000000", "#FFFFFF")
}

function tintOf(p: Project): { h: number; c: number } {
  const brand = hexToOklch(normalizeHex(p.brand) ?? "#1F2937")
  if (p.tint === "neutral") return { h: 0, c: 0 }
  if (p.tint === "warm") return { h: 80, c: 0.012 }
  if (p.tint === "cool") return { h: 255, c: 0.012 }
  return { h: brand.h, c: brand.c < 0.02 ? 0 : 0.014 }
}

function buildMode(p: Project, mode: Mode): ModeColors {
  const target = minContrast(p)
  const { h, c } = tintOf(p)
  const brand = normalizeHex(p.brand) ?? "#1F2937"
  const light = mode === "light"
  const at = (l: number, k = 1) => oklchToHex({ l, c: c * k, h })

  const neutral = light ? at(0.985, 0.6) : at(0.155)
  const surface = light ? at(0.962, 0.8) : at(0.2)
  const surfaceRaised = light ? at(0.935) : at(0.245)
  const outline = light ? at(0.885) : at(0.3)
  const outlineStrong = ensureContrast(
    light ? at(0.62) : at(0.52),
    surfaceRaised,
    3
  )
  const onSurface = ensureContrast(
    light ? at(0.2, 1.4) : at(0.95, 0.7),
    surfaceRaised,
    Math.max(target, 7)
  )
  const onSurfaceMuted = ensureContrast(
    light ? at(0.5, 1.2) : at(0.72, 0.9),
    surfaceRaised,
    target
  )

  // A brand colour that disappears into the page gets a mode-specific tone.
  const primary =
    contrast(brand, neutral) >= 3 ? brand : ensureContrast(brand, neutral, 4.5)
  const onPrimary = onFill(primary, target)

  const link = ensureContrast(primary, surface, target)
  const error = ensureContrast(light ? "#B3261E" : "#FF8A80", surface, target)

  return {
    neutral,
    surface,
    surfaceRaised,
    outline,
    outlineStrong,
    onSurface,
    onSurfaceMuted,
    primary,
    onPrimary,
    link,
    error,
  }
}

export function buildPalette(p: Project): Palette {
  const modes: Mode[] = p.scheme === "both" ? ["light", "dark"] : [p.scheme]
  const tertiary = normalizeHex(p.accent) ?? "#B8422E"
  const onTertiary = onFill(tertiary, minContrast(p))
  return {
    modes,
    light: modes.includes("light") ? buildMode(p, "light") : undefined,
    dark: modes.includes("dark") ? buildMode(p, "dark") : undefined,
    tertiary,
    onTertiary,
  }
}

const NAME = /^[\p{L}0-9 ]{2,40}$/u

export function fontsOf(p: Project) {
  const pair = pairById[p.pair] ?? pairById["fraunces-public"]
  const cd = p.customDisplay.trim()
  const cb = p.customBody.trim()
  return {
    pair,
    display: NAME.test(cd) ? cd : pair.display,
    body: NAME.test(cb) ? cb : pair.body,
    mono: pair.mono ?? null,
    displayKind: NAME.test(cd) ? ("sans" as FontKind) : pair.displayKind,
    custom: NAME.test(cd) || NAME.test(cb),
  }
}

export function deriveTokens(p: Project): Tokens {
  const f = fontsOf(p)
  const r = p.ratio
  const b = p.base
  const px = (n: number) => Math.round(n)
  const serif = f.displayKind === "serif"
  const heavy = f.pair.heavy
  const labelFamily = f.mono ?? f.body
  const displaySize = Math.min(120, px(b * r ** 5))

  const type: Tokens["type"] = {
    "headline-display": {
      family: f.display,
      size: displaySize,
      weight: heavy,
      lineHeight: displaySize > 80 ? 0.98 : 1.04,
      tracking: serif ? -0.02 : -0.035,
    },
    "headline-lg": {
      family: f.display,
      size: px(b * r ** 3),
      weight: heavy,
      lineHeight: 1.1,
      tracking: serif ? -0.015 : -0.025,
    },
    "headline-md": {
      family: f.display,
      size: px(b * r ** 2),
      weight: heavy,
      lineHeight: 1.2,
      tracking: serif ? -0.01 : -0.015,
    },
    "body-lg": {
      family: f.body,
      size: px(b * Math.min(r, 1.25)),
      weight: 400,
      lineHeight: 1.5,
      tracking: 0,
    },
    "body-md": {
      family: f.body,
      size: b,
      weight: 400,
      lineHeight: p.density === "compact" ? 1.5 : 1.6,
      tracking: 0,
    },
    "body-sm": {
      family: f.body,
      size: b - 2,
      weight: 400,
      lineHeight: 1.5,
      tracking: 0,
    },
    "label-md": {
      family: f.body,
      size: b - 2,
      weight: 600,
      lineHeight: 1.2,
      tracking: 0,
    },
    "label-sm": {
      family: labelFamily,
      size: 12,
      weight: 500,
      lineHeight: 1.2,
      tracking: 0.08,
    },
  }

  const smDisplay = Math.min(56, Math.max(34, px(b * r ** 3.2)))
  const typeSm: Tokens["typeSm"] = {
    "headline-display": {
      ...type["headline-display"],
      size: smDisplay,
      lineHeight: 1.04,
    },
    "headline-lg": {
      ...type["headline-lg"],
      size: Math.min(36, px(b * r ** 2.2)),
    },
    "headline-md": {
      ...type["headline-md"],
      size: Math.min(26, px(b * r ** 1.5)),
    },
  }

  const section = { compact: 64, standard: 96, airy: 128 }[p.density]
  const spacing: Tokens["spacing"] = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 40,
    "2xl": 64,
    gutter: { compact: 16, standard: 24, airy: 32 }[p.density],
    margin: 24,
    section,
    sectionSm: Math.round((section * 0.6) / 8) * 8,
    container: p.maxWidth,
  }

  const scale = {
    sharp: [0, 0, 0],
    soft: [4, 8, 12],
    round: [8, 14, 24],
    pill: [10, 18, 28],
  }[p.radius]
  const rounded: Tokens["rounded"] = {
    none: 0,
    sm: scale[0],
    md: scale[1],
    lg: scale[2],
    full: 9999,
    button: p.radius === "pill" ? 9999 : scale[1],
    card: scale[2],
    input: scale[1],
  }

  const motion: Tokens["motion"] =
    p.motion === "none"
      ? null
      : p.motion === "subtle"
        ? {
            "state-change": { duration: 120, delay: 0, easing: "ease-out" },
            "surface-enter": {
              duration: 240,
              delay: 0,
              easing: "cubic-bezier(0.2, 0, 0, 1)",
            },
            "surface-exit": {
              duration: 160,
              delay: 0,
              easing: "cubic-bezier(0.3, 0, 1, 1)",
            },
          }
        : {
            "state-change": {
              duration: 160,
              delay: 0,
              easing: "cubic-bezier(0.2, 0, 0, 1)",
            },
            "surface-enter": {
              duration: 480,
              delay: 0,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            },
            "surface-exit": {
              duration: 220,
              delay: 0,
              easing: "cubic-bezier(0.3, 0, 1, 1)",
            },
          }

  const shadow =
    p.depth === "shadow"
      ? "0 1px 2px rgb(0 0 0 / 0.06), 0 12px 32px -8px rgb(0 0 0 / 0.16)"
      : "none"

  return {
    palette: buildPalette(p),
    fonts: {
      display: f.display,
      body: f.body,
      mono: f.mono,
      displayKind: f.displayKind,
    },
    type,
    typeSm,
    spacing,
    rounded,
    motion,
    shadow,
    target: minContrast(p),
  }
}

export const modeColors = (t: Tokens, mode?: Mode): ModeColors =>
  (mode && t.palette[mode]) || t.palette[t.palette.modes[0]]!

const generic = (kind: FontKind) =>
  kind === "serif"
    ? "Georgia, serif"
    : kind === "mono"
      ? "ui-monospace, monospace"
      : "system-ui, sans-serif"

export const stackOf = (family: string, kind: FontKind) =>
  `"${family}", ${generic(kind)}`
