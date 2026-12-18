import { defaultFonts } from "@/lib/gen/catalog"
import { contrast, fmtRatio, hexToOklch } from "@/lib/gen/color"
import { fontsOf, type Tokens } from "@/lib/gen/derive"
import { missingCopy } from "@/lib/gen/files/brief"
import { bytesOf, linesOf, type GenFile } from "@/lib/gen/files"
import { activeBlocks, type Project } from "@/lib/gen/model"
import type { StepId } from "@/lib/gen/steps"

export type Finding = {
  level: "error" | "warn" | "info"
  id: string
  title: string
  detail: string
  step: StepId
}

export const AGENTS_WARN = 150
export const AGENTS_MAX = 200
export const CONTEXT_MAX = 32 * 1024

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/** Structural checks on the generated DESIGN.md, mirroring the rules of the official linter. */
export function lintDesign(body: string) {
  const fm = body.split("\n---\n")[0].split("\n").slice(1)
  const paths = new Set<string>()
  const stack: string[] = []
  for (const line of fm) {
    const m = /^(\s*)("?[\w-]+"?):\s*(.*)$/.exec(line)
    if (!m) continue
    const depth = m[1].length / 2
    stack.length = depth
    stack[depth] = m[2].replace(/"/g, "")
    paths.add(stack.join("."))
  }
  const refs = [...body.matchAll(/\{([\w.-]+)\}/g)].map((m) => m[1])
  const broken = [...new Set(refs.filter((r) => !paths.has(r)))]
  const used = new Set(refs)
  const colours = [...paths].filter(
    (p) =>
      p.startsWith("colors.") && !["colors.light", "colors.dark"].includes(p)
  )
  const orphaned = colours.filter((c) => !used.has(c))
  const order = [
    "Overview",
    "Colors",
    "Typography",
    "Layout",
    "Elevation & Depth",
    "Shapes",
    "Motion & Micro-interaction",
    "Voice & Content Strategy",
    "Components",
    "Do's and Don'ts",
  ]
  const found = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1])
  const ordered = found.every(
    (h, i) =>
      order.indexOf(h) > -1 &&
      (i === 0 || order.indexOf(found[i - 1]) < order.indexOf(h))
  )
  return {
    colours: colours.length,
    components: [...paths].filter((p) => /^components\.[\w-]+$/.test(p)).length,
    broken,
    orphaned,
    ordered,
    primary: paths.has("colors.primary"),
  }
}

export function lintProject(
  p: Project,
  t: Tokens,
  files: GenFile[]
): Finding[] {
  const out: Finding[] = []
  const add = (f: Finding) => out.push(f)

  /* brief */
  if (!p.name.trim())
    add({
      level: "warn",
      id: "name",
      title: "Projekt nie ma nazwy",
      detail: "W plikach pojawi się nazwa robocza „Nowy projekt”.",
      step: "projekt",
    })
  if (!p.oneLiner.trim())
    add({
      level: "warn",
      id: "oneliner",
      title: "Brakuje zdania „co to jest i dla kogo”",
      detail:
        "Bez niego agent nie wie, co buduje. W BRIEF.md zostanie znacznik do uzupełnienia.",
      step: "cel",
    })
  if (!p.audience.trim())
    add({
      level: "warn",
      id: "audience",
      title: "Nie wskazano odbiorcy",
      detail:
        "Ton, przykłady i kolejność sekcji zależą od tego, do kogo mówimy.",
      step: "cel",
    })
  if (!p.cta.trim())
    add({
      level: "warn",
      id: "cta",
      title: "Brakuje głównej akcji",
      detail: "Każda strona prowadzi do jednej akcji. Podaj tekst przycisku.",
      step: "cel",
    })

  /* content */
  const h1 = activeBlocks(p).find((b) => b.id === "hero")?.copy.h1 ?? ""
  if (words(h1) > 10)
    add({
      level: "warn",
      id: "h1",
      title: `Nagłówek ma ${words(h1)} słów`,
      detail:
        "Obietnica mieści się w 10 słowach. Resztę przenieś do podtytułu.",
      step: "tresc",
    })
  if (!p.tones.length)
    add({
      level: "warn",
      id: "tone",
      title: "Nie wybrano tonu",
      detail:
        "Wybierz od jednego do trzech przymiotników, inaczej agent użyje tonu domyślnego.",
      step: "tresc",
    })
  const copy = missingCopy(p)
  if (copy.total - copy.filled > 0)
    add({
      level: "info",
      id: "copy",
      title: `Pola treści do uzupełnienia: ${copy.total - copy.filled} z ${copy.total}`,
      detail:
        "W plikach zostaną widoczne znaczniki [DO UZUPEŁNIENIA]. Agent ich nie zastąpi zmyślonym tekstem.",
      step: "tresc",
    })
  if (p.form === "panstwo" && p.formality === 0)
    add({
      level: "warn",
      id: "form",
      title: "Forma „Państwo” i swobodny ton",
      detail:
        "To połączenie rzadko brzmi naturalnie. Zmień formę albo rejestr.",
      step: "tresc",
    })

  /* colour */
  for (const mode of t.palette.modes) {
    const c = t.palette[mode]!
    const label =
      t.palette.modes.length > 1
        ? ` (motyw ${mode === "light" ? "jasny" : "ciemny"})`
        : ""
    const pairs: [string, string, string, number][] = [
      ["Tekst na przycisku głównym", c.onPrimary, c.primary, t.target],
      ["Tekst na akcencie", t.palette.onTertiary, t.palette.tertiary, t.target],
      ["Tekst pomocniczy", c.onSurfaceMuted, c.surfaceRaised, t.target],
      ["Link", c.link, c.surface, t.target],
    ]
    for (const [name, fg, bg, target] of pairs) {
      const r = contrast(fg, bg)
      if (r < target)
        add({
          level: "warn",
          id: `contrast-${mode}-${name}`,
          title: `${name}: kontrast ${fmtRatio(r)}:1${label}`,
          detail: `Wymagane ${String(target).replace(".", ",")}:1 (WCAG ${p.a11y}). Rozjaśnij lub przyciemnij kolor w kroku „Kolor”.`,
          step: "kolor",
        })
    }
    if (
      c.primary.toUpperCase() !==
      (p.brand.toUpperCase().length === 7 ? p.brand.toUpperCase() : c.primary)
    )
      add({
        level: "info",
        id: `tone-${mode}`,
        title: `Kolor marki dostał inny odcień${label}`,
        detail: `Oryginał zlewał się z tłem, więc przyciski używają ${c.primary}. Kolor marki w drugim motywie zostaje bez zmian.`,
        step: "kolor",
      })
  }
  const a = hexToOklch(t.palette.tertiary)
  const b = hexToOklch(p.brand)
  if (
    Math.abs(a.l - b.l) < 0.06 &&
    Math.abs(a.c - b.c) < 0.04 &&
    Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h)) < 20
  )
    add({
      level: "info",
      id: "accent",
      title: "Akcent prawie nie różni się od koloru marki",
      detail:
        "Akcent ma wyróżniać. Wybierz odcień z innej części koła barw albo wyraźnie inną jasność.",
      step: "kolor",
    })

  /* type */
  const f = fontsOf(p)
  if (f.custom)
    add({
      level: "info",
      id: "custom-font",
      title: "Własny krój: sprawdź polskie znaki",
      detail:
        "Generator nie zna tego kroju. Upewnij się, że ma podzbiór latin-ext i potrzebne grubości.",
      step: "typografia",
    })
  const banned = [f.display, f.body].filter((n) =>
    defaultFonts.some((d) => d.toLowerCase() === n.toLowerCase())
  )
  if (banned.length && p.slop.fonts)
    add({
      level: "warn",
      id: "banned-font",
      title: `Krój ${banned.join(", ")} jest na liście zakazów`,
      detail:
        "Wybrany krój i reguła „bez krojów domyślnych” wykluczają się. Zmień krój albo wyłącz regułę.",
      step: "typografia",
    })

  /* soft contradictions */
  if (
    ["editorial", "luxury", "soft"].includes(p.direction) &&
    p.motion === "expressive"
  )
    add({
      level: "info",
      id: "calm-motion",
      title: "Spokojny kierunek, ekspresyjny ruch",
      detail:
        "Te decyzje ciągną w różne strony. Jeśli to świadomy wybór, zostaw.",
      step: "forma",
    })
  if (p.density === "compact" && p.ratio === 1.5)
    add({
      level: "info",
      id: "dense-scale",
      title: "Zwarty układ i skala plakatowa",
      detail:
        "Nagłówki zajmą większość ekranu, a treść ma być gęsta. Rozważ skalę 1,25 lub 1,333.",
      step: "typografia",
    })
  if (p.direction === "brutal" && (p.radius === "round" || p.radius === "pill"))
    add({
      level: "info",
      id: "brutal-round",
      title: "Brutalizm z zaokrągleniami",
      detail: "Kierunek zakłada ostre krawędzie. Zaokrąglenia zmiękczą efekt.",
      step: "forma",
    })
  if (p.kind === "aplikacja" && p.stack === "html")
    add({
      level: "warn",
      id: "app-html",
      title: "Aplikacja bez frameworka",
      detail:
        "Ekrany, stany i dane w czystym HTML szybko stają się trudne w utrzymaniu. Wybierz Next.js lub Vite.",
      step: "technologia",
    })
  if (p.tool === "chat" && p.pack === "full")
    add({
      level: "info",
      id: "chat",
      title: "Narzędzie czatowe nie czyta folderów",
      detail:
        "Zamiast archiwum użyj opcji „Jeden dokument do czatu”: pliki na górze, polecenie na końcu.",
      step: "pakiet",
    })

  /* files */
  const agents = files.find((x) => x.path === "AGENTS.md")
  if (agents) {
    const n = linesOf(agents.body)
    if (n > AGENTS_MAX)
      add({
        level: "error",
        id: "agents-len",
        title: `AGENTS.md ma ${n} linii`,
        detail: `Powyżej ${AGENTS_MAX} linii agent gorzej trzyma się reguł. Skróć własne wymagania.`,
        step: "jakosc",
      })
    else if (n > AGENTS_WARN)
      add({
        level: "warn",
        id: "agents-len",
        title: `AGENTS.md ma ${n} linii`,
        detail: `Zalecane najwyżej ${AGENTS_WARN}. Plik jest wczytywany w każdej sesji.`,
        step: "jakosc",
      })
    if (bytesOf(agents.body) > CONTEXT_MAX)
      add({
        level: "error",
        id: "agents-size",
        title: "AGENTS.md przekracza 32 KiB",
        detail: "Codex obcina pliki instrukcji powyżej tego limitu.",
        step: "jakosc",
      })
  }
  const design = files.find((x) => x.path === "DESIGN.md")
  if (design) {
    const d = lintDesign(design.body)
    if (d.broken.length)
      add({
        level: "error",
        id: "design-ref",
        title: "DESIGN.md: odwołanie do nieistniejącego tokenu",
        detail: d.broken.join(", "),
        step: "pakiet",
      })
    if (d.orphaned.length)
      add({
        level: "warn",
        id: "design-orphan",
        title: "DESIGN.md: token koloru bez użycia",
        detail: d.orphaned.join(", "),
        step: "pakiet",
      })
    if (!d.ordered)
      add({
        level: "warn",
        id: "design-order",
        title: "DESIGN.md: sekcje poza kolejnością",
        detail: "Kolejność sekcji różni się od specyfikacji.",
        step: "pakiet",
      })
  }
  return out
}

export const countBy = (f: Finding[], level: Finding["level"]) =>
  f.filter((x) => x.level === level).length
