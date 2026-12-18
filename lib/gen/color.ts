/**
 * Colour maths for the generator: sRGB <-> OKLCH, WCAG contrast, gamut mapping.
 * OKLab matrices: Björn Ottosson, https://bottosson.github.io/posts/oklab/
 */

export type Oklch = { l: number; c: number; h: number }
type Rgb = [number, number, number]

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function normalizeHex(input: string): string | null {
  const m = HEX.exec(input.trim())
  if (!m) return null
  const h = m[1]
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h
  return "#" + full.toUpperCase()
}

function hexToRgb(hex: string): Rgb {
  const n = parseInt((normalizeHex(hex) ?? "#000000").slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, "0")
  return ("#" + to(r) + to(g) + to(b)).toUpperCase()
}

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
const toGamma = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055

function rgbToOklch(rgb: Rgb): Oklch {
  const [r, g, b] = rgb.map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const c = Math.hypot(A, B)
  let h = (Math.atan2(B, A) * 180) / Math.PI
  if (h < 0) h += 360
  return { l: L, c, h: c < 0.0005 ? 0 : h }
}

function oklchToLinear({ l: L, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const EPS = 0.0005
const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -EPS && v <= 1 + EPS)

export function hexToOklch(hex: string): Oklch {
  return rgbToOklch(hexToRgb(hex))
}

/** OKLCH -> hex. Out-of-gamut colours keep lightness and hue and lose chroma. */
export function oklchToHex(o: Oklch): string {
  const l = Math.min(1, Math.max(0, o.l))
  let lin = oklchToLinear({ ...o, l })
  if (!inGamut(lin)) {
    let lo = 0
    let hi = o.c
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2
      if (inGamut(oklchToLinear({ l, c: mid, h: o.h }))) lo = mid
      else hi = mid
    }
    lin = oklchToLinear({ l, c: lo, h: o.h })
  }
  return rgbToHex(lin.map(toGamma) as Rgb)
}

/** Largest chroma the sRGB gamut holds at this lightness and hue. */
export function maxChroma(l: number, h: number): number {
  let lo = 0
  let hi = 0.4
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2
    if (inGamut(oklchToLinear({ l, c: mid, h }))) lo = mid
    else hi = mid
  }
  return lo
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.x contrast ratio, 1–21. */
export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** The more readable of two inks on a fill. */
export function bestOn(bg: string, dark = "#0B0B0A", light = "#FFFFFF") {
  return contrast(dark, bg) >= contrast(light, bg) ? dark : light
}

/**
 * Move a colour's lightness (hue and chroma kept where the gamut allows)
 * until it reaches the target contrast against `bg`.
 */
export function ensureContrast(fg: string, bg: string, target: number): string {
  if (contrast(fg, bg) >= target) return normalizeHex(fg) ?? fg
  const o = hexToOklch(fg)
  const darker = luminance(bg) > 0.4
  let best = fg
  for (let i = 1; i <= 100; i++) {
    const l = darker ? o.l - i * 0.01 : o.l + i * 0.01
    if (l < 0 || l > 1) break
    best = oklchToHex({ ...o, l })
    if (contrast(best, bg) >= target) return best
  }
  return darker ? "#000000" : "#FFFFFF"
}

export function withLightness(hex: string, l: number): string {
  return oklchToHex({ ...hexToOklch(hex), l })
}

const round = (n: number, d: number) => {
  const f = 10 ** d
  return Math.round(n * f) / f
}

/** `oklch(0.62 0.19 259)` for theme.css. */
export function cssOklch(hex: string): string {
  const o = hexToOklch(hex)
  return `oklch(${round(o.l, 3)} ${round(o.c, 3)} ${round(o.h, 1)})`
}

/** Plain English name of a colour, for the prose of DESIGN.md. */
export function colourName(hex: string): string {
  const { l, c, h } = hexToOklch(hex)
  if (c < 0.015)
    return l < 0.25
      ? "near-black"
      : l < 0.6
        ? "grey"
        : l < 0.9
          ? "light grey"
          : "off-white"
  const names: [number, string][] = [
    [20, "red"],
    [50, "orange"],
    [85, "amber"],
    [110, "yellow"],
    [135, "lime"],
    [165, "green"],
    [195, "teal"],
    [230, "cyan"],
    [265, "blue"],
    [295, "indigo"],
    [325, "violet"],
    [350, "magenta"],
    [360, "red"],
  ]
  let name = names.find(([max]) => h <= max)?.[1] ?? "red"
  if (
    (name === "orange" || name === "amber" || name === "red") &&
    l < 0.5 &&
    c < 0.12
  )
    name = "brown"
  const tone =
    l < 0.35 ? "deep " : l > 0.82 ? "pale " : c < 0.06 ? "muted " : ""
  return tone + name
}

export const fmtRatio = (n: number) =>
  (Math.floor(n * 100) / 100).toFixed(2).replace(".", ",")
