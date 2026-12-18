import {
  blockById,
  blocks,
  directionById,
  dodItems,
  kinds,
  slopRules,
  type BlockId,
  type CtaType,
  type Density,
  type Depth,
  type DirectionId,
  type DodId,
  type HeroLayout,
  type Imagery,
  type KindId,
  type Motion,
  type PkgId,
  type Radius,
  type Ratio,
  type Scheme,
  type SlopId,
  type StackId,
  type Tint,
  type ToneId,
  type ToolId,
} from "@/lib/gen/catalog"

export type BlockState = {
  id: BlockId
  on: boolean
  /** Empty string = the library default. */
  purpose: string
  copy: Record<string, string>
}

export type Reference = { url: string; take: string; avoid: string }

/** Everything the user decides. The single source for every generated file. */
export type Project = {
  v: 1
  mode: "klient" | "pro"

  /* Projekt */
  kind: KindId
  name: string
  form: "ty" | "panstwo"

  /* Cel */
  oneLiner: string
  problem: string
  audience: string
  moment: string
  device: "telefon" | "komputer" | "oba"
  cta: string
  ctaType: CtaType
  goal: string
  proof: string

  /* Struktura */
  blocks: BlockState[]
  pages: { name: string; purpose: string }[]
  outOfScope: string[]

  /* Treść i ton */
  tones: ToneId[]
  formality: number
  plain: number
  bannedWords: string

  /* Kierunek */
  direction: DirectionId
  slop: Record<SlopId, boolean>
  slopExtra: string
  refs: Reference[]

  /* Kolor */
  brand: string
  accent: string
  tint: Tint
  scheme: Scheme

  /* Typografia */
  pair: string
  customDisplay: string
  customBody: string
  ratio: Ratio
  base: 16 | 17 | 18

  /* Forma */
  density: Density
  maxWidth: 1080 | 1200 | 1280 | 1440
  hero: HeroLayout
  radius: Radius
  depth: Depth
  motion: Motion
  imagery: Imagery

  /* Technologia */
  tool: ToolId
  stack: StackId
  pkg: PkgId
  hosting: string

  /* Jakość */
  a11y: "AA" | "AAA"
  dod: Record<DodId, boolean>
  deadline: string
  assets: string[]
  requirements: string
  questions: string

  /* Pakiet */
  pack: "min" | "full"
}

export const DRAFT_NAME = "Nowy projekt"

/**
 * Library order with the kind's own sequence applied to the blocks it switches on.
 * Blocks that start switched off keep their natural place, so turning one on puts it where it belongs.
 */
function blocksFor(kind: KindId, previous?: BlockState[]): BlockState[] {
  const k = kinds.find((x) => x.id === kind)!
  const scope = kind === "aplikacja" ? "app" : "site"
  const prev = new Map((previous ?? []).map((b) => [b.id, b]))
  const library = blocks.filter((b) => b.scope === scope).map((b) => b.id)
  const picked = [...k.blocks]
  const order = library.map((id) =>
    k.blocks.includes(id) ? picked.shift()! : id
  )
  return order.map((id) => ({
    id,
    on: k.blocks.includes(id) || !!blockById[id].always,
    purpose: prev.get(id)?.purpose ?? "",
    copy: prev.get(id)?.copy ?? {},
  }))
}

export function defaultProject(): Project {
  const d = directionById.editorial.preset
  return {
    v: 1,
    mode: "klient",
    kind: "landing",
    name: "",
    form: "ty",
    oneLiner: "",
    problem: "",
    audience: "",
    moment: "",
    device: "telefon",
    cta: "",
    ctaType: "form",
    goal: "",
    proof: "",
    blocks: blocksFor("landing"),
    pages: [],
    outOfScope: [],
    tones: ["rzeczowy", "cieply"],
    formality: 1,
    plain: 1,
    bannedWords: "",
    direction: "editorial",
    slop: Object.fromEntries(slopRules.map((r) => [r.id, true])) as Record<
      SlopId,
      boolean
    >,
    slopExtra: "",
    refs: [],
    ...d,
    customDisplay: "",
    customBody: "",
    base: 17,
    maxWidth: 1200,
    tool: "claude-code",
    stack: "next",
    pkg: "npm",
    hosting: "Vercel",
    a11y: "AA",
    dod: Object.fromEntries(dodItems.map((i) => [i.id, i.on])) as Record<
      DodId,
      boolean
    >,
    deadline: "",
    assets: [],
    requirements: "",
    questions: "",
    pack: "full",
  }
}

/** Switching the kind swaps the block library but keeps purposes and copy already written. */
export function withKind(p: Project, kind: KindId): Project {
  if (p.kind === kind) return p
  const k = kinds.find((x) => x.id === kind)!
  return {
    ...p,
    kind,
    blocks: blocksFor(kind, p.blocks),
    pages: k.pages.map((x) => ({ ...x })),
    ctaType:
      kind === "aplikacja"
        ? "app"
        : kind === "sklep"
          ? "buy"
          : p.ctaType === "app" || p.ctaType === "buy"
            ? "form"
            : p.ctaType,
    stack:
      kind === "aplikacja" && (p.stack === "html" || p.stack === "astro")
        ? "next"
        : p.stack,
  }
}

/** A direction is a preset: it overwrites the visual choices, never the brief. */
export function withDirection(p: Project, direction: DirectionId): Project {
  return {
    ...p,
    direction,
    ...directionById[direction].preset,
    customDisplay: "",
    customBody: "",
  }
}

/** Fill gaps after loading older or partial data (share links, imports, localStorage). */
export function hydrate(raw: unknown): Project {
  const base = defaultProject()
  if (!raw || typeof raw !== "object") return base
  const r = raw as Partial<Project>
  const kind = kinds.some((k) => k.id === r.kind)
    ? (r.kind as KindId)
    : base.kind
  const scope = kind === "aplikacja" ? "app" : "site"
  const saved = Array.isArray(r.blocks)
    ? r.blocks.filter((b) => b && blockById[b.id]?.scope === scope)
    : []
  const known = new Set(saved.map((b) => b.id))
  const merged: BlockState[] = [
    ...saved.map((b) => ({
      id: b.id,
      on: !!b.on || !!blockById[b.id].always,
      purpose: typeof b.purpose === "string" ? b.purpose : "",
      copy: b.copy && typeof b.copy === "object" ? { ...b.copy } : {},
    })),
    ...blocksFor(kind)
      .filter((b) => !known.has(b.id))
      .map((b) => ({ ...b, on: !!blockById[b.id].always })),
  ]
  const footer = merged.findIndex((b) => b.id === "footer")
  if (footer > -1 && footer !== merged.length - 1)
    merged.push(...merged.splice(footer, 1))
  return {
    ...base,
    ...r,
    v: 1,
    kind,
    blocks: saved.length ? merged : blocksFor(kind),
    pages: Array.isArray(r.pages)
      ? r.pages
          .filter((x) => x && typeof x.name === "string")
          .map((x) => ({ name: x.name, purpose: x.purpose ?? "" }))
      : base.pages,
    outOfScope: Array.isArray(r.outOfScope)
      ? r.outOfScope.filter((x) => typeof x === "string")
      : [],
    tones: Array.isArray(r.tones) ? r.tones.slice(0, 3) : base.tones,
    slop: { ...base.slop, ...(r.slop ?? {}) },
    dod: { ...base.dod, ...(r.dod ?? {}) },
    refs: Array.isArray(r.refs)
      ? r.refs.slice(0, 4).map((x) => ({
          url: x?.url ?? "",
          take: x?.take ?? "",
          avoid: x?.avoid ?? "",
        }))
      : [],
    assets: Array.isArray(r.assets)
      ? r.assets.filter((x) => typeof x === "string")
      : [],
  }
}

export const activeBlocks = (p: Project) => p.blocks.filter((b) => b.on)

export const purposeOf = (b: BlockState) =>
  b.purpose.trim() || blockById[b.id].purpose

export const projectName = (p: Project) => p.name.trim() || DRAFT_NAME

export function slug(text: string): string {
  const map: Record<string, string> = {
    ą: "a",
    ć: "c",
    ę: "e",
    ł: "l",
    ń: "n",
    ó: "o",
    ś: "s",
    ź: "z",
    ż: "z",
  }
  return (
    text
      .toLowerCase()
      .replace(/[ąćęłńóśźż]/g, (c) => map[c])
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "projekt"
  )
}
