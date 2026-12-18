import { directionById, kinds, slopRules, tones } from "@/lib/gen/catalog"
import { colourName, contrast } from "@/lib/gen/color"
import {
  modeColors,
  type Mode,
  type ModeColors,
  type Tokens,
  type TypeLevel,
} from "@/lib/gen/derive"
import { projectName, type Project } from "@/lib/gen/model"

const q = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
const px = (n: number) => `${n}px`
const em = (n: number) => `${n}em`
const ratio = (a: string, b: string) =>
  (Math.floor(contrast(a, b) * 10) / 10).toFixed(1)

/** Colour token names in file order, with the palette key they read from. */
export const MODE_TOKENS: [name: string, key: keyof ModeColors][] = [
  ["neutral", "neutral"],
  ["surface", "surface"],
  ["surface-raised", "surfaceRaised"],
  ["outline", "outline"],
  ["outline-strong", "outlineStrong"],
  ["on-surface", "onSurface"],
  ["on-surface-muted", "onSurfaceMuted"],
  ["link", "link"],
  ["error", "error"],
]

function typographyYaml(levels: Record<string, TypeLevel>, indent: string) {
  const out: string[] = []
  for (const [name, l] of Object.entries(levels)) {
    out.push(`${indent}${name}:`)
    out.push(`${indent}  fontFamily: ${l.family}`)
    out.push(`${indent}  fontSize: ${px(l.size)}`)
    out.push(`${indent}  fontWeight: ${l.weight}`)
    out.push(`${indent}  lineHeight: ${l.lineHeight}`)
    out.push(`${indent}  letterSpacing: ${em(l.tracking)}`)
  }
  return out
}

function component(name: string, props: Record<string, string>) {
  return [
    `  ${name}:`,
    ...Object.entries(props).map(
      ([k, v]) => `    ${k}: ${v.startsWith("{") ? q(v) : v}`
    ),
  ]
}

export function frontMatter(p: Project, t: Tokens): string {
  const { palette } = t
  const both = palette.modes.length > 1
  const first = palette.modes[0]
  const main = modeColors(t)
  const dir = directionById[p.direction]
  const kind = kinds.find((k) => k.id === p.kind)!
  const y: string[] = []

  y.push("---")
  y.push("version: alpha")
  y.push(`name: ${q(projectName(p))}`)
  y.push(
    `description: ${q(`${dir.id[0].toUpperCase()}${dir.id.slice(1)} design system for ${kind.en}. Tokens are normative; prose explains how to apply them.`)}`
  )

  /* colours */
  y.push("colors:")
  y.push(`  primary: ${q(main.primary)}`)
  y.push(`  on-primary: ${q(main.onPrimary)}`)
  y.push(`  tertiary: ${q(palette.tertiary)}`)
  y.push(`  on-tertiary: ${q(palette.onTertiary)}`)
  if (!both) {
    for (const [name, key] of MODE_TOKENS) y.push(`  ${name}: ${q(main[key])}`)
  } else {
    for (const mode of palette.modes) {
      const c = palette[mode]!
      y.push(`  ${mode}:`)
      for (const [name, key] of MODE_TOKENS) y.push(`    ${name}: ${q(c[key])}`)
      if (
        mode !== first &&
        (c.primary !== main.primary || c.onPrimary !== main.onPrimary)
      ) {
        y.push(`    primary: ${q(c.primary)}`)
        y.push(`    on-primary: ${q(c.onPrimary)}`)
      }
    }
  }

  /* typography */
  y.push("typography:")
  y.push(...typographyYaml(t.type, "  "))
  y.push("  sm:")
  y.push(...typographyYaml(t.typeSm, "    "))

  /* shape and space */
  y.push("rounded:")
  for (const k of ["none", "sm", "md", "lg", "full"] as const)
    y.push(`  ${k}: ${px(t.rounded[k])}`)
  y.push("spacing:")
  for (const k of ["xs", "sm", "md", "lg", "xl", "2xl"] as const)
    y.push(`  ${k}: ${px(t.spacing[k])}`)
  y.push(`  gutter: ${px(t.spacing.gutter)}`)
  y.push(`  margin: ${px(t.spacing.margin)}`)
  y.push(`  section: ${px(t.spacing.section)}`)
  y.push(`  section-mobile: ${px(t.spacing.sectionSm)}`)
  y.push(`  container: ${px(t.spacing.container)}`)

  /* motion */
  if (t.motion) {
    y.push("motion:")
    for (const [name, m] of Object.entries(t.motion)) {
      y.push(`  ${name}:`)
      y.push(`    duration: ${m.duration}ms`)
      y.push(`    delay: ${m.delay}ms`)
      y.push(
        `    timingFunction: ${m.easing.includes(",") ? q(m.easing) : m.easing}`
      )
    }
  } else {
    y.push("omitted:")
    y.push("  - section: motion")
    y.push(
      `    reason: "The interface does not animate; state changes are instant."`
    )
  }

  /* components: every colour token is referenced at least once */
  const btnRadius = p.radius === "pill" ? "{rounded.full}" : "{rounded.md}"
  const set = (mode: Mode | null, suffix: string) => {
    const c = (name: string) => `{colors.${mode ? mode + "." : ""}${name}}`
    const out: string[] = []
    out.push(
      ...component(`page${suffix}`, {
        backgroundColor: c("neutral"),
        textColor: c("on-surface"),
        typography: "{typography.body-md}",
      })
    )
    out.push(
      ...component(`card${suffix}`, {
        backgroundColor: c("surface"),
        textColor: c("on-surface"),
        rounded: "{rounded.lg}",
        padding: "24px",
      })
    )
    out.push(
      ...component(`text-muted${suffix}`, {
        backgroundColor: c("surface"),
        textColor: c("on-surface-muted"),
        typography: "{typography.body-sm}",
      })
    )
    out.push(
      ...component(`link${suffix}`, {
        backgroundColor: c("surface"),
        textColor: c("link"),
      })
    )
    out.push(
      ...component(`button-secondary${suffix}`, {
        backgroundColor: c("surface-raised"),
        textColor: c("on-surface"),
        typography: "{typography.label-md}",
        rounded: btnRadius,
        height: "48px",
        padding: "20px",
      })
    )
    out.push(
      ...component(`input${suffix}`, {
        backgroundColor: c("neutral"),
        textColor: c("on-surface"),
        typography: "{typography.body-md}",
        rounded: "{rounded.md}",
        height: "48px",
        padding: "14px",
      })
    )
    out.push(
      ...component(`input-error-text${suffix}`, {
        backgroundColor: c("surface"),
        textColor: c("error"),
        typography: "{typography.body-sm}",
      })
    )
    out.push(
      ...component(`input-outline${suffix}`, {
        backgroundColor: c("outline-strong"),
        height: "1px",
      })
    )
    out.push(
      ...component(`divider${suffix}`, {
        backgroundColor: c("outline"),
        height: "1px",
      })
    )
    return out
  }
  y.push("components:")
  y.push(
    ...component("button-primary", {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.label-md}",
      rounded: btnRadius,
      height: "48px",
      padding: "20px",
    })
  )
  y.push(
    ...component("badge", {
      backgroundColor: "{colors.tertiary}",
      textColor: "{colors.on-tertiary}",
      typography: "{typography.label-sm}",
      rounded: p.radius === "pill" ? "{rounded.full}" : "{rounded.sm}",
      padding: "6px",
    })
  )
  y.push(...component("headline", { typography: "{typography.headline-lg}" }))
  if (!both) y.push(...set(null, ""))
  else {
    y.push(...set(first, ""))
    const second = palette.modes[1]
    const c2 = palette[second]!
    y.push(...set(second, `-${second}`))
    if (c2.primary !== main.primary || c2.onPrimary !== main.onPrimary)
      y.push(
        ...component(`button-primary-${second}`, {
          backgroundColor: `{colors.${second}.primary}`,
          textColor: `{colors.${second}.on-primary}`,
        })
      )
  }
  y.push("---")
  return y.join("\n")
}

/* ——— Prose ——— */

const heroProse = {
  left: "Hero: left-aligned headline spanning 8–10 columns, lead and the primary button below it. No image competes with the headline.",
  center:
    "Hero: centred headline and lead (max 20 words per line) with the primary button below. Media, if any, sits under the text.",
  split:
    "Hero: two columns on desktop, text in the left six and media in the right six. On phones the text comes first.",
}

const densityProse = {
  compact:
    "Compact: information-dense, short vertical gaps, more content per screen.",
  standard: "Standard: balanced whitespace, one idea per section.",
  airy: "Spacious: wide margins and long vertical gaps; few elements per screen.",
}

const imageryProse = {
  photo:
    "Real photography of the actual product, place or work, in natural light. No stock-looking people, no 3D renders.",
  illustration:
    "Flat illustration drawn in palette colours only. No photographs, no gradients inside illustrations.",
  type: "Typography is the imagery. No photos or illustrations unless CONTENT.md names one.",
  product:
    "Product screenshots and interface fragments shown in simple frames. No decorative imagery.",
}

function depthProse(p: Project) {
  if (p.depth === "flat")
    return "Flat. No shadows and no borders around sections. Hierarchy comes from spacing, type size and the step from `neutral` to `surface`."
  if (p.depth === "outline")
    return p.direction === "brutal"
      ? "Rules instead of shadows: 2px lines in `on-surface` around cards and between sections. No drop shadows anywhere."
      : "Hairlines instead of shadows: 1px `outline` borders around cards and between rows. No drop shadows anywhere."
  if (p.depth === "tonal")
    return "Tonal layers: the page sits on `neutral`, cards on `surface`, raised or interactive elements on `surface-raised`. Only form fields have borders; nothing has a shadow."
  return "Soft elevation: cards, menus and dialogs share one shadow (`0 1px 2px rgb(0 0 0 / 0.06), 0 12px 32px -8px rgb(0 0 0 / 0.16)`). Everything else is flat. Never stack shadows and never apply one to text."
}

function shapeProse(p: Project, t: Tokens) {
  const r = t.rounded
  if (p.radius === "sharp")
    return "Square corners everywhere (0px): buttons, inputs, cards and images. Do not round anything."
  if (p.radius === "pill")
    return `Buttons, chips and badges are fully rounded (\`rounded.full\`). Inputs use ${r.md}px and cards and images ${r.lg}px.`
  return `${p.radius === "soft" ? "Small" : "Generous"} radii: ${r.sm}px for small controls (chips, checkboxes), ${r.md}px for buttons and inputs, ${r.lg}px for cards and images. Do not mix sharp and rounded corners in one view.`
}

function motionProse(p: Project) {
  if (p.motion === "none")
    return "No animation. State changes are instant; only native browser behaviour remains (focus ring, native scrolling). Do not add transitions, reveals or loaders that move."
  const shared =
    "Animate only `transform` and `opacity`. Honour `prefers-reduced-motion` by replacing movement with an instant state change. Never alter native scrolling: no smooth-scroll libraries, no scroll-jacking, no parallax."
  if (p.motion === "subtle")
    return `Quick and understated. Hover and press feedback uses \`state-change\`; menus, dialogs and accordions use \`surface-enter\` and \`surface-exit\`. On first load the hero text fades up once (\`surface-enter\`, 60ms stagger). Nothing else animates on scroll and nothing loops. ${shared}`
  return `One orchestrated entrance per page: hero headline, lead and button rise in sequence (\`surface-enter\`, 80ms stagger). Section headings reveal once as they enter the viewport. Buttons scale to 0.97 on press with \`state-change\`. Nothing loops. ${shared}`
}

function voiceProse(p: Project) {
  const picked = tones.filter((x) => p.tones.includes(x.id))
  const formality = [
    "Casual and conversational.",
    "Friendly but tidy: full sentences, no slang.",
    "Neutral, professional register.",
    "Formal: complete sentences, no colloquialisms.",
    "Highly formal and reserved.",
  ][p.formality]
  const plain = [
    "Plain words only; no specialist terms.",
    "Plain words; explain any specialist term the first time it appears.",
    "A mix: field terms are fine when the audience uses them.",
    "Specialist vocabulary is expected; do not over-explain.",
    "Dense expert language for readers who know the field.",
  ][p.plain]
  const you =
    p.form === "ty"
      ? "Address the reader as „Ty” (second person singular, lower-case „ty”, „twój” inside sentences)."
      : "Address the reader as „Państwo” (formal plural: „Zapraszamy Państwa”, „Państwa dane”)."
  const sample =
    p.form === "ty"
      ? "„Sprawdź adres e-mail: brakuje znaku @.”"
      : "„Proszę sprawdzić adres e-mail: brakuje znaku @.”"
  const banned = p.bannedWords
    .split(/[,\n;]/)
    .map((s) => s.trim())
    .filter(Boolean)
  const lines = [
    `- **Language:** all user-facing copy is Polish (pl-PL). ${you}`,
    `- **Tone of voice:** ${picked.map((x) => x.en).join(", ") || "neutral"}. ${picked.map((x) => `${x.en[0].toUpperCase()}${x.en.slice(1)}: ${x.means}; rules out ${x.rulesOut}.`).join(" ")}`,
    `- **Register:** ${formality} ${plain}`,
    "- **Capitalization:** sentence case in headings, buttons, labels and menu items. Polish does not use title case.",
    `- **Terminology:** one word per concept; reuse the terms from CONTENT.md.${banned.length ? ` Never use: ${banned.map((b) => `„${b}”`).join(", ")}.` : ""}`,
    `- **Button and action labels:** a verb phrase naming the outcome („Wyślij zapytanie”, never „OK” or „Wyślij”).${p.cta.trim() ? ` The primary action is always labelled „${p.cta.trim()}”.` : ""}`,
    `- **Empty, loading and error states:** say what happened and what to do next; never blame the reader. Example: ${sample}`,
    "- **Numbers, dates and units:** Polish formats: `12 marca 2026`, `14:30`, decimal comma (`4,9`), space as thousands separator (`1 200`), currency after the amount (`49 zł`), non-breaking space between a number and its unit.",
    "- **Source of copy:** CONTENT.md holds the final wording. This section governs tone only for text CONTENT.md does not cover.",
  ]
  return lines.join("\n")
}

function colorsProse(p: Project, t: Tokens) {
  const main = modeColors(t)
  const { palette } = t
  const both = palette.modes.length > 1
  const lines = [
    `- **Primary (${main.primary}):** the brand colour, ${colourName(main.primary)}. It fills the single most important action on a screen. Text on it uses on-primary (${main.onPrimary}), contrast ${ratio(main.onPrimary, main.primary)}:1.`,
    `- **Tertiary (${palette.tertiary}):** the accent, ${colourName(palette.tertiary)}, for badges, highlights and data emphasis. Never for body text or large surfaces.`,
    `- **Neutral (${main.neutral}), surface (${main.surface}), surface raised (${main.surfaceRaised}):** page background, cards and raised or interactive areas, in that order.`,
    `- **On-surface (${main.onSurface}) and on-surface muted (${main.onSurfaceMuted}):** primary and secondary text; ${ratio(main.onSurface, main.surface)}:1 and ${ratio(main.onSurfaceMuted, main.surface)}:1 on surface.`,
    `- **Link (${main.link}):** the primary hue adjusted to reach ${t.target}:1 as text. Use it for text links and focus rings.`,
    `- **Outline (${main.outline}) and outline strong (${main.outlineStrong}):** hairlines and dividers; form-field borders (at least 3:1).`,
    `- **Error (${main.error}):** validation messages only.`,
  ]
  const head = both
    ? `Two themes. ${palette.modes[0] === "light" ? "Light" : "Dark"} is the default; the other mirrors it token for token under \`colors.${palette.modes[1]}\`. Follow \`prefers-color-scheme\`; add a manual switch only if BRIEF.md asks for one. Values below describe the default theme.`
    : `One ${palette.modes[0]} theme. Do not add a second theme.`
  return `${head}\n\n${lines.join("\n")}\n\nProportions: roughly 70% neutral and surface, 25% text, 5% primary and tertiary together. Colour is never the only carrier of meaning.`
}

function typographyProse(p: Project, t: Tokens) {
  const f = t.fonts
  const d = t.type["headline-display"]
  const same = f.display === f.body
  const fam = same
    ? `One family, **${f.display}**, in contrasting weights`
    : `Two families: **${f.display}** for headlines and **${f.body}** for text`
  const lines = [
    `${fam}${f.mono ? `, plus **${f.mono}** for labels and data` : ""}. Self-host the files (for example with \`next/font\` or Fontsource) in the \`latin\` and \`latin-ext\` subsets, so Polish diacritics render, only in the weights used by the tokens, with \`font-display: swap\`. All families are open-licensed and listed on Google Fonts.`,
    "",
    `- **Scale:** modular, ratio ${p.ratio}, base ${p.base}px. The display size is ${(d.size / p.base).toFixed(1)}× the body size; keep that jump and do not add in-between sizes.`,
    `- **Headlines:** ${f.display} ${d.weight}, tight leading and negative tracking as tokenised. One h1 per page.`,
    `- **Body:** ${f.body} ${p.base}px / ${t.type["body-md"].lineHeight}. Keep the measure between 60 and 75 characters (\`max-width: 68ch\`).`,
    `- **Labels:** ${f.mono ? `${f.mono}, uppercase, 0.08em tracking, for metadata, captions and table headers` : `${f.body} semibold for buttons and form labels; small labels uppercase with 0.08em tracking`}.`,
    "- **Phones:** use the `sm` group for the three headline levels. Body sizes do not change.",
    '- **Polish typesetting:** set `lang="pl"`, use `text-wrap: balance` on headlines and `text-wrap: pretty` on paragraphs, and put a non-breaking space after single-letter words (a, i, o, u, w, z).',
  ]
  return lines.join("\n")
}

function componentsProse(p: Project, t: Tokens) {
  const app = p.kind === "aplikacja"
  const nav = app
    ? "Sidebar on desktop with the screens from SITEMAP.md, collapsing to a top bar with a menu button under 768px. The current screen is marked with `surface-raised` and `aria-current`."
    : "Top bar with the brand on the left, three to five links and the primary button on the right. Under 768px the links collapse into a menu button; the primary button stays visible."
  const lines = [
    "- **Buttons:** one `button-primary` per screen, 48px high, `label-md`. Secondary actions use `button-secondary`; tertiary actions are text links. Hover darkens the fill by 8% (`color-mix`), focus shows a 2px `link` ring with 2px offset, disabled drops to 40% opacity.",
    "- **Inputs:** 48px high with a visible label above the field (never placeholder-only), a 1px `outline-strong` border and the error text in `error` under the field.",
    `- **Cards:** \`card\` on surface, 24px padding, ${t.rounded.lg}px radius. ${p.depth === "shadow" ? "Cards carry the single elevation shadow." : p.depth === "outline" ? "Cards are outlined, not shadowed." : "Cards have no border and no shadow."}`,
    `- **Navigation:** ${nav}`,
    "- **Badges:** `badge` in tertiary, for status and highlights only.",
    "- **Icons:** Lucide, 1.5px stroke, 20px inline and 24px standalone. Never emoji.",
    `- **Images:** ${imageryProse[p.imagery]} Fixed aspect ratios (4:3 in cards, 16:9 in the hero), Polish \`alt\` text, lazy-loaded below the fold.`,
    "- **Touch targets:** at least 44 × 44px.",
  ]
  return lines.join("\n")
}

function dosProse(p: Project, t: Tokens, refs: boolean) {
  const dir = directionById[p.direction]
  const extra = p.slopExtra
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
  const lines = [
    "- Do use `primary` only for the single most important action per screen.",
    `- Do keep text contrast at or above ${t.target}:1 (WCAG 2.2 ${p.a11y}); large text and interface outlines at or above 3:1.`,
    "- Do take every colour, size, radius and duration from the tokens. If a value is missing, ask instead of inventing one.",
    "- Do use real copy from CONTENT.md and keep `[DO UZUPEŁNIENIA: …]` placeholders visible.",
    `- Don't make the interface ${dir.not}.`,
    ...slopRules.filter((r) => p.slop[r.id]).map((r) => `- ${r.en}`),
    ...extra.map((e) => `- Don't (client's note, in Polish): ${e}`),
  ]
  if (refs)
    lines.push(
      "- Do read `@references/REFERENCES.md` before designing: it says what to take from each reference and what to leave."
    )
  return lines.join("\n")
}

export function designMd(
  p: Project,
  t: Tokens,
  opts: { refs: boolean }
): string {
  const dir = directionById[p.direction]
  const picked = tones.filter((x) => p.tones.includes(x.id)).map((x) => x.en)
  const s = t.spacing
  const overview = [
    `${dir.en} It is not ${dir.not}.`,
    "",
    `- **Should feel:** ${picked.length ? picked.join(", ") : "clear and calm"}.`,
    `- **Density:** ${densityProse[p.density]}`,
    `- **Imagery:** ${imageryProse[p.imagery]}`,
    "- **Audience and goal:** see BRIEF.md. This file covers only how the product looks, moves and sounds.",
    "- **When a case is not covered here:** choose the quieter option that reuses existing tokens. Do not introduce new colours, fonts, radii or effects.",
  ].join("\n")

  const layout = [
    `- **Container:** max ${s.container}px, side margins ${s.margin}px (16px on phones).`,
    `- **Grid:** 12 columns with a ${s.gutter}px gutter on desktop, 4 columns on phones.`,
    `- **Spacing:** 8px base scale with a 4px half step. Sections are separated by ${s.section}px on desktop and ${s.sectionSm}px on phones.`,
    `- **Density:** ${densityProse[p.density]}`,
    `- **${heroProse[p.hero].replace("Hero: ", "Hero:** ")}`,
    `- **Order of work:** ${p.device === "komputer" ? "the audience is mostly on desktop; design at 1280px first, then adapt down to 375px" : "the audience is mostly on phones; design at 375px first, then scale up"}. Verify at 375, 768, 1280 and 1536px.`,
  ].join("\n")

  return [
    frontMatter(p, t),
    "",
    `# ${projectName(p)}: design system`,
    "",
    "## Overview",
    "",
    overview,
    "",
    "## Colors",
    "",
    colorsProse(p, t),
    "",
    "## Typography",
    "",
    typographyProse(p, t),
    "",
    "## Layout",
    "",
    layout,
    "",
    "## Elevation & Depth",
    "",
    depthProse(p),
    "",
    "## Shapes",
    "",
    shapeProse(p, t),
    "",
    "## Motion & Micro-interaction",
    "",
    motionProse(p),
    "",
    "## Voice & Content Strategy",
    "",
    voiceProse(p),
    "",
    "## Components",
    "",
    componentsProse(p, t),
    "",
    "## Do's and Don'ts",
    "",
    dosProse(p, t, opts.refs),
    "",
  ].join("\n")
}
