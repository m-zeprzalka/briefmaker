import { deriveTokens, type Tokens } from "@/lib/gen/derive"
import {
  adapterMd,
  agentsMd,
  copilotMd,
  promptMd,
  startMessage,
  tasksMd,
  type PackOpts,
} from "@/lib/gen/files/agents"
import {
  briefMd,
  contentMd,
  referencesMd,
  sitemapMd,
} from "@/lib/gen/files/brief"
import { designMd } from "@/lib/gen/files/design"
import { themeCss, tokensJson } from "@/lib/gen/files/tokens"
import type { Project } from "@/lib/gen/model"

export type FileGroup = "start" | "brief" | "design" | "build"

export type GenFile = {
  path: string
  lang: "md" | "css" | "json"
  body: string
  group: FileGroup
  /** One line for the file list (Polish). */
  about: string
  /** Who opens it and when. */
  reader: string
}

export const hasRefs = (p: Project) =>
  p.refs.some((r) => r.url.trim() || r.take.trim())

export function packOpts(p: Project): PackOpts {
  const full = p.pack === "full"
  return { full, refs: full && hasRefs(p) }
}

export function buildFiles(p: Project, tokens?: Tokens): GenFile[] {
  const t = tokens ?? deriveTokens(p)
  const o = packOpts(p)
  const files: GenFile[] = []
  const add = (f: GenFile) => files.push(f)

  add({
    path: "PROMPT.md",
    lang: "md",
    body: promptMd(p, o),
    group: "start",
    about: "Instrukcja użycia i pierwsza wiadomość do agenta",
    reader: "Ty, na początku",
  })
  add({
    path: "AGENTS.md",
    lang: "md",
    body: agentsMd(p, t, o),
    group: "start",
    about: "Reguły, kolejność czytania plików i definicja „gotowe”",
    reader: "Agent, w każdej sesji",
  })
  add({
    path: "CLAUDE.md",
    lang: "md",
    body: adapterMd(),
    group: "start",
    about: "Adapter dla Claude Code: importuje AGENTS.md",
    reader: "Claude Code",
  })
  add({
    path: "GEMINI.md",
    lang: "md",
    body: adapterMd(),
    group: "start",
    about: "Adapter dla Gemini CLI: importuje AGENTS.md",
    reader: "Gemini CLI",
  })
  if (o.full)
    add({
      path: ".github/copilot-instructions.md",
      lang: "md",
      body: copilotMd(p),
      group: "start",
      about: "Wskaźnik dla GitHub Copilot",
      reader: "GitHub Copilot",
    })

  add({
    path: "BRIEF.md",
    lang: "md",
    body: briefMd(p, { full: o.full }),
    group: "brief",
    about: "Cel, odbiorca, zakres i kryteria akceptacji",
    reader: "Agent i klient",
  })
  if (o.full) {
    add({
      path: "SITEMAP.md",
      lang: "md",
      body: sitemapMd(p),
      group: "brief",
      about: "Strony i sekcje w kolejności budowy, każda z celem",
      reader: "Agent i klient",
    })
    add({
      path: "CONTENT.md",
      lang: "md",
      body: contentMd(p),
      group: "brief",
      about: "Gotowe teksty, mikroteksty i SEO",
      reader: "Agent i klient",
    })
  }

  add({
    path: "DESIGN.md",
    lang: "md",
    body: designMd(p, t, { refs: o.refs }),
    group: "design",
    about: "Tokeny i zasady wyglądu, ruchu i języka (specyfikacja DESIGN.md)",
    reader: "Agent, przed projektowaniem",
  })
  if (o.full) {
    add({
      path: "tokens/theme.css",
      lang: "css",
      body: themeCss(p, t),
      group: "design",
      about: "Te same tokeny jako zmienne CSS: Tailwind v4 i shadcn/ui",
      reader: "Kod projektu",
    })
    add({
      path: "tokens/tokens.json",
      lang: "json",
      body: tokensJson(p, t),
      group: "design",
      about: "Te same tokeny w formacie W3C Design Tokens",
      reader: "Figma i inne narzędzia",
    })
    if (o.refs)
      add({
        path: "references/REFERENCES.md",
        lang: "md",
        body: referencesMd(p),
        group: "design",
        about: "Referencje: co wziąć, co zostawić",
        reader: "Agent, przed projektowaniem",
      })
    add({
      path: "TASKS.md",
      lang: "md",
      body: tasksMd(p, t, o),
      group: "build",
      about: "Fazy pracy z warunkiem zakończenia każdej",
      reader: "Agent, faza po fazie",
    })
  }
  return files
}

const CHAT_ORDER = [
  "AGENTS.md",
  "BRIEF.md",
  "SITEMAP.md",
  "CONTENT.md",
  "DESIGN.md",
  "references/REFERENCES.md",
  "TASKS.md",
]

/** Everything in one message for chat tools: documents first, the instruction last. */
export function singleDocument(p: Project, files: GenFile[]): string {
  const o = packOpts(p)
  const docs = CHAT_ORDER.map((path) =>
    files.find((f) => f.path === path)
  ).filter(Boolean) as GenFile[]
  const out: string[] = ["<documents>"]
  for (const f of docs) {
    out.push("<document>")
    out.push(`<source>${f.path}</source>`)
    out.push("<document_content>")
    out.push(f.body.trimEnd())
    out.push("</document_content>")
    out.push("</document>")
  }
  out.push("</documents>")
  out.push("")
  out.push(startMessage(p, o))
  return out.join("\n") + "\n"
}

export const bytesOf = (text: string) => new TextEncoder().encode(text).length
export const linesOf = (text: string) => text.trimEnd().split("\n").length

/** Polish plural: 1 linia, 2 linie, 5 linii. */
export function linesText(n: number): string {
  const d = n % 10
  const h = n % 100
  const word =
    n === 1
      ? "linia"
      : d >= 2 && d <= 4 && !(h >= 12 && h <= 14)
        ? "linie"
        : "linii"
  return `${n} ${word}`
}
