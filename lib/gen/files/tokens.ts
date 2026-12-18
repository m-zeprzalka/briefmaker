import { cssOklch, hexToOklch } from "@/lib/gen/color"
import { MODE_TOKENS } from "@/lib/gen/files/design"
import {
  stackOf,
  type Mode,
  type ModeColors,
  type Tokens,
  type TypeLevel,
} from "@/lib/gen/derive"
import { projectName, type Project } from "@/lib/gen/model"

const rem = (px: number) => `${Math.round((px / 16) * 1000) / 1000}rem`

function modeVars(c: ModeColors, t: Tokens, indent = "  "): string[] {
  const row = (name: string, hex: string) =>
    `${indent}--${name}: ${cssOklch(hex)}; /* ${hex} */`
  return [
    ...MODE_TOKENS.map(([name, key]) => row(name, c[key])),
    row("primary", c.primary),
    row("on-primary", c.onPrimary),
    row("tertiary", t.palette.tertiary),
    row("on-tertiary", t.palette.onTertiary),
  ]
}

export function themeCss(p: Project, t: Tokens): string {
  const { palette, fonts, type, typeSm, spacing: s, rounded: r } = t
  const [first, second] = palette.modes as [Mode, Mode | undefined]
  const size = (l: TypeLevel) => `${l.size}px`
  const o: string[] = []

  o.push("/*")
  o.push(` * tokens/theme.css · ${projectName(p)}`)
  o.push(
    " * Built from the same choices as DESIGN.md. DESIGN.md is the source of truth:"
  )
  o.push(" * change a value there first, then mirror it here.")
  o.push(" * Colours are OKLCH with the hex value in a comment.")
  o.push(
    " * The @theme block targets Tailwind CSS v4; the variable names in :root match shadcn/ui."
  )
  o.push(
    " * Without Tailwind, browsers skip @theme: use the custom properties from :root directly."
  )
  o.push(" */")
  o.push("")
  o.push(":root {")
  o.push(`  color-scheme: ${second ? `${first} ${second}` : first};`)
  o.push("")
  o.push(`  /* palette: ${first} */`)
  o.push(...modeVars(palette[first]!, t))
  o.push("")
  o.push("  /* shadcn/ui names mapped to the palette */")
  o.push("  --background: var(--neutral);")
  o.push("  --foreground: var(--on-surface);")
  o.push("  --card: var(--surface);")
  o.push("  --card-foreground: var(--on-surface);")
  o.push("  --popover: var(--surface);")
  o.push("  --popover-foreground: var(--on-surface);")
  o.push("  --primary-foreground: var(--on-primary);")
  o.push("  --secondary: var(--surface-raised);")
  o.push("  --secondary-foreground: var(--on-surface);")
  o.push("  --muted: var(--surface);")
  o.push("  --muted-foreground: var(--on-surface-muted);")
  o.push(
    "  --accent: var(--surface-raised); /* in shadcn/ui “accent” is the hover surface; the brand accent is --tertiary */"
  )
  o.push("  --accent-foreground: var(--on-surface);")
  o.push("  --destructive: var(--error);")
  o.push("  --border: var(--outline);")
  o.push("  --input: var(--outline-strong);")
  o.push("  --ring: var(--link);")
  o.push(`  --radius: ${rem(r.md)};`)
  o.push("")
  o.push("  /* type */")
  o.push(`  --font-display: ${stackOf(fonts.display, fonts.displayKind)};`)
  o.push(`  --font-body: ${stackOf(fonts.body, "sans")};`)
  if (fonts.mono) o.push(`  --font-mono: ${stackOf(fonts.mono, "mono")};`)
  o.push(`  --size-display: ${size(type["headline-display"])};`)
  o.push(`  --size-h2: ${size(type["headline-lg"])};`)
  o.push(`  --size-h3: ${size(type["headline-md"])};`)
  o.push("")
  o.push("  /* space, shape, depth */")
  o.push(`  --section: ${s.section}px;`)
  o.push(`  --margin: ${s.margin}px;`)
  o.push(`  --gutter: ${s.gutter}px;`)
  o.push(`  --shadow-card: ${t.shadow};`)
  if (t.motion) {
    o.push("")
    o.push("  /* motion */")
    o.push(`  --duration-state: ${t.motion["state-change"].duration}ms;`)
    o.push(`  --duration-enter: ${t.motion["surface-enter"].duration}ms;`)
    o.push(`  --duration-exit: ${t.motion["surface-exit"].duration}ms;`)
  }
  o.push("}")
  o.push("")
  if (second) {
    o.push(
      `/* palette: ${second}. Put the class on <html>, or set it from prefers-color-scheme. */`
    )
    o.push(`.${second} {`)
    o.push(...modeVars(palette[second]!, t))
    o.push("}")
    o.push("")
  }
  o.push("@media (max-width: 767px) {")
  o.push("  :root {")
  o.push(`    --size-display: ${size(typeSm["headline-display"])};`)
  o.push(`    --size-h2: ${size(typeSm["headline-lg"])};`)
  o.push(`    --size-h3: ${size(typeSm["headline-md"])};`)
  o.push(`    --section: ${s.sectionSm}px;`)
  o.push("    --margin: 16px;")
  o.push("  }")
  o.push("}")
  o.push("")
  o.push("@theme inline {")
  for (const n of [
    "background",
    "foreground",
    "card",
    "card-foreground",
    "popover",
    "popover-foreground",
    "primary",
    "primary-foreground",
    "secondary",
    "secondary-foreground",
    "muted",
    "muted-foreground",
    "accent",
    "accent-foreground",
    "destructive",
    "border",
    "input",
    "ring",
  ])
    o.push(`  --color-${n}: var(--${n});`)
  for (const n of [
    "surface",
    "surface-raised",
    "outline-strong",
    "link",
    "tertiary",
    "on-tertiary",
  ])
    o.push(`  --color-${n}: var(--${n});`)
  o.push("")
  o.push("  --font-display: var(--font-display);")
  o.push("  --font-sans: var(--font-body);")
  if (fonts.mono) o.push("  --font-mono: var(--font-mono);")
  o.push("")
  const text = (name: string, value: string, l: TypeLevel) => {
    o.push(`  --text-${name}: ${value};`)
    o.push(`  --text-${name}--line-height: ${l.lineHeight};`)
    o.push(`  --text-${name}--letter-spacing: ${l.tracking}em;`)
    o.push(`  --text-${name}--font-weight: ${l.weight};`)
  }
  text("display", "var(--size-display)", type["headline-display"])
  text("h2", "var(--size-h2)", type["headline-lg"])
  text("h3", "var(--size-h3)", type["headline-md"])
  text("lead", size(type["body-lg"]), type["body-lg"])
  text("base", size(type["body-md"]), type["body-md"])
  text("sm", size(type["body-sm"]), type["body-sm"])
  text("label", size(type["label-sm"]), type["label-sm"])
  o.push("")
  o.push(`  --radius-sm: ${r.sm}px;`)
  o.push(`  --radius-md: ${r.md}px;`)
  o.push(`  --radius-lg: ${r.lg}px;`)
  o.push(`  --radius-button: ${r.button}px;`)
  o.push("")
  o.push("  --spacing-section: var(--section);")
  o.push("  --spacing-gutter: var(--gutter);")
  o.push("  --spacing-margin: var(--margin);")
  o.push(`  --container-page: ${s.container}px;`)
  o.push("  --shadow-card: var(--shadow-card);")
  if (t.motion) {
    o.push("")
    o.push(`  --ease-state: ${t.motion["state-change"].easing};`)
    o.push(`  --ease-enter: ${t.motion["surface-enter"].easing};`)
    o.push(`  --ease-exit: ${t.motion["surface-exit"].easing};`)
  }
  o.push("}")
  o.push("")
  o.push("@media (prefers-reduced-motion: reduce) {")
  o.push("  *,")
  o.push("  *::before,")
  o.push("  *::after {")
  o.push("    animation-duration: 0.01ms !important;")
  o.push("    transition-duration: 0.01ms !important;")
  o.push("    scroll-behavior: auto !important;")
  o.push("  }")
  o.push("}")
  o.push("")
  return o.join("\n")
}

/* ——— W3C Design Tokens (DTCG 2025.10), same shape as `design.md export --format dtcg` ——— */

const round3 = (n: number) => Math.round(n * 1000) / 1000

function dtcgColor(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return {
    $value: {
      colorSpace: "srgb",
      components: [
        round3(((n >> 16) & 255) / 255),
        round3(((n >> 8) & 255) / 255),
        round3((n & 255) / 255),
      ],
      hex: hex.toLowerCase(),
    },
  }
}

const dim = (value: number, unit: "px" | "em" = "px") => ({ value, unit })

function dtcgType(l: TypeLevel) {
  return {
    $type: "typography",
    $value: {
      fontFamily: l.family,
      fontSize: dim(l.size),
      fontWeight: l.weight,
      letterSpacing: dim(l.tracking, "em"),
      lineHeight: l.lineHeight,
    },
  }
}

function bezier(easing: string): number[] {
  const m = /cubic-bezier\(([^)]+)\)/.exec(easing)
  if (m) return m[1].split(",").map((x) => Number(x.trim()))
  return easing === "ease-out" ? [0, 0, 0.58, 1] : [0.25, 0.1, 0.25, 1]
}

export function tokensJson(p: Project, t: Tokens): string {
  const { palette } = t
  const both = palette.modes.length > 1
  const main = palette[palette.modes[0]]!
  const modeGroup = (c: ModeColors) =>
    Object.fromEntries(
      MODE_TOKENS.map(([name, key]) => [name, dtcgColor(c[key])])
    )

  const color: Record<string, unknown> = {
    $type: "color",
    primary: dtcgColor(main.primary),
    "on-primary": dtcgColor(main.onPrimary),
    tertiary: dtcgColor(palette.tertiary),
    "on-tertiary": dtcgColor(palette.onTertiary),
  }
  if (!both) Object.assign(color, modeGroup(main))
  else
    for (const m of palette.modes) {
      const c = palette[m]!
      color[m] = {
        ...modeGroup(c),
        ...(c.primary !== main.primary || c.onPrimary !== main.onPrimary
          ? {
              primary: dtcgColor(c.primary),
              "on-primary": dtcgColor(c.onPrimary),
            }
          : {}),
      }
    }

  const s = t.spacing
  const json: Record<string, unknown> = {
    $schema: "https://www.designtokens.org/schemas/2025.10/format.json",
    $description: `Design tokens for ${projectName(p)}. Mirrors the front matter of DESIGN.md.`,
    color,
    spacing: {
      $type: "dimension",
      xs: { $value: dim(s.xs) },
      sm: { $value: dim(s.sm) },
      md: { $value: dim(s.md) },
      lg: { $value: dim(s.lg) },
      xl: { $value: dim(s.xl) },
      "2xl": { $value: dim(s["2xl"]) },
      gutter: { $value: dim(s.gutter) },
      margin: { $value: dim(s.margin) },
      section: { $value: dim(s.section) },
      "section-mobile": { $value: dim(s.sectionSm) },
      container: { $value: dim(s.container) },
    },
    rounded: {
      $type: "dimension",
      none: { $value: dim(0) },
      sm: { $value: dim(t.rounded.sm) },
      md: { $value: dim(t.rounded.md) },
      lg: { $value: dim(t.rounded.lg) },
      full: { $value: dim(9999) },
    },
    typography: {
      ...Object.fromEntries(
        Object.entries(t.type).map(([k, l]) => [k, dtcgType(l)])
      ),
      sm: Object.fromEntries(
        Object.entries(t.typeSm).map(([k, l]) => [k, dtcgType(l)])
      ),
    },
  }
  if (t.motion)
    json.motion = Object.fromEntries(
      Object.entries(t.motion).map(([k, m]) => [
        k,
        {
          $type: "transition",
          $value: {
            duration: { value: m.duration, unit: "ms" },
            delay: { value: m.delay, unit: "ms" },
            timingFunction: bezier(m.easing),
          },
        },
      ])
    )
  return JSON.stringify(json, null, 2) + "\n"
}

/** OKLCH triple for the Pro colour readout. */
export const oklchText = (hex: string) => {
  const o = hexToOklch(hex)
  return `${(o.l * 100).toFixed(0)}% ${o.c.toFixed(3)} ${o.h.toFixed(0)}°`
}
