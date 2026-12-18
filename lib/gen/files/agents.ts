import {
  blockById,
  dodItems,
  kinds,
  slopRules,
  stacks,
  tools,
} from "@/lib/gen/catalog"
import type { Tokens } from "@/lib/gen/derive"
import { activeBlocks, projectName, slug, type Project } from "@/lib/gen/model"

export type PackOpts = { full: boolean; refs: boolean }

const run = (p: Project, script: string) =>
  p.pkg === "npm" ? `npm run ${script}` : `${p.pkg} ${script}`
const install = (p: Project) => `${p.pkg} install`

function sources(o: PackOpts): [file: string, what: string][] {
  const list: [string, string][] = [
    ["BRIEF.md", "goal, audience, scope and acceptance criteria (Polish)"],
  ]
  if (o.full) {
    list.push(["SITEMAP.md", "pages and sections in build order (Polish)"])
    list.push(["CONTENT.md", "final copy; use it verbatim (Polish)"])
  }
  list.push([
    "DESIGN.md",
    "design tokens (YAML front matter, normative) and visual, motion and voice rules",
  ])
  if (o.full) {
    list.push([
      "tokens/theme.css, tokens/tokens.json",
      "the same tokens, ready to import",
    ])
    if (o.refs)
      list.push([
        "references/REFERENCES.md",
        "what to take from each visual reference and what to leave",
      ])
    list.push(["TASKS.md", "phases; work one phase at a time"])
  }
  return list
}

export function agentsMd(p: Project, t: Tokens, o: PackOpts): string {
  const kind = kinds.find((k) => k.id === p.kind)!
  const stack = stacks.find((s) => s.id === p.stack)!
  const f = t.fonts
  const families = [
    ...new Set([f.display, f.body, f.mono].filter(Boolean)),
  ].join(", ")
  const out: string[] = []

  out.push(`# AGENTS.md: ${projectName(p)}`)
  out.push("")
  out.push("## Project")
  out.push("")
  out.push(
    `${projectName(p)} is ${kind.en}. This file routes you to the specification and sets the hard rules; it does not repeat what the other files say.`
  )
  if (p.oneLiner.trim())
    out.push(`In one sentence (Polish): „${p.oneLiner.trim()}”`)
  if (p.cta.trim()) out.push(`Primary action: „${p.cta.trim()}”.`)
  out.push("")
  out.push("## Source of truth")
  out.push("")
  out.push(
    "Read these files in this order before writing code. Every decision lives in exactly one of them."
  )
  out.push("")
  sources(o).forEach(([file, what], i) =>
    out.push(`${i + 1}. ${file}: ${what}`)
  )
  out.push("")
  out.push(
    `If files disagree, this order wins: the user's message in chat > BRIEF.md > DESIGN.md${o.full ? " > CONTENT.md > SITEMAP.md > TASKS.md" : ""}. Report the conflict and ask; do not resolve it by guessing.`
  )
  out.push("")
  out.push("## Stack and commands")
  out.push("")
  if (p.stack === "auto") {
    out.push(
      "- The stack is not decided. In your first reply propose one (framework, styling, hosting) with a one-line reason each, then wait for approval before installing anything."
    )
    out.push(
      "- Whatever the stack, styling reads its values from the tokens in DESIGN.md."
    )
  } else {
    for (const line of stack.en)
      out.push(
        `- ${o.full ? line : line.replace(/tokens\/theme\.css/g, "DESIGN.md")}`
      )
    if (stack.scripts)
      out.push(
        `- Install: \`${install(p)}\` · Dev: \`${run(p, "dev")}\` · Build: \`${run(p, "build")}\` · Lint: \`${run(p, "lint")}\``
      )
    else
      out.push(
        "- No install step. The site must open straight from the file system (`index.html`)."
      )
  }
  out.push(
    `- Hosting target: ${p.hosting}. Do not deploy, push or publish unless asked.`
  )
  out.push("")
  out.push("## Rules")
  out.push("")
  out.push(
    `- All user-facing copy is Polish (pl-PL); address the reader as ${p.form === "ty" ? "„Ty”" : "„Państwo”"}. Set \`<html lang="pl">\`. Reply to the user in Polish.`
  )
  out.push(
    `- Copy comes from ${o.full ? "CONTENT.md" : "BRIEF.md → Załącznik: treści"} verbatim. Text marked \`[DO UZUPEŁNIENIA: …]\` stays visible as a placeholder; never replace it with invented facts, prices, testimonials or logos.`
  )
  out.push(
    `- Use only the tokens from DESIGN.md${o.full ? " (tokens/theme.css)" : ""}. No raw hex colours, ad-hoc font sizes, radii or durations in components.`
  )
  out.push(
    `- Fonts: ${families} only, self-hosted with the \`latin-ext\` subset so Polish diacritics render in every weight.`
  )
  out.push("- Icons: Lucide. Every image has Polish `alt` text.")
  out.push(
    `- ${p.device === "komputer" ? "The audience is mostly on desktop: design at 1280px first, then adapt down to 375px." : "The audience is mostly on phones: build mobile-first, starting at 375px."}`
  )
  out.push(
    `- Accessibility: WCAG 2.2 ${p.a11y}. Semantic landmarks, one h1 per page, visible focus, a label on every field.`
  )
  out.push(
    `- Work one phase at a time${o.full ? " from TASKS.md" : ""} and stop for review after each. Keep changes inside the current phase.`
  )
  out.push(
    "- When something is missing or ambiguous, ask one precise question instead of assuming."
  )
  out.push("")
  out.push("## Never")
  out.push("")
  out.push(
    `- Add pages, sections or features that are not in ${o.full ? "SITEMAP.md" : "BRIEF.md → section 5"}, or anything listed in BRIEF.md → „Poza zakresem”.`
  )
  const short: Record<string, string> = {
    fonts:
      "Use Inter, Roboto, Arial, Open Sans, Space Grotesk or system fonts.",
    gradient: "Use purple gradients or gradient text.",
    emoji: "Use emoji as icons.",
    lorem: "Use lorem ipsum or invented numbers, testimonials and logos.",
  }
  for (const r of slopRules)
    if (p.slop[r.id] && short[r.id]) out.push(`- ${short[r.id]}`)
  out.push(
    "- Change native scrolling: no smooth-scroll libraries, no scroll-jacking."
  )
  out.push("- Add a dependency without saying why it is needed.")
  out.push(
    "- Commit secrets, call paid services or collect personal data beyond what BRIEF.md describes."
  )
  out.push(
    "- The full list of visual don'ts is in DESIGN.md → Do's and Don'ts."
  )
  out.push("")
  out.push("## Definition of done")
  out.push("")
  if (stack.scripts)
    out.push(
      `- [ ] \`${run(p, "build")}\` and \`${run(p, "lint")}\` finish with 0 errors.`
    )
  else if (p.stack === "html")
    out.push(
      "- [ ] Every page opens from the file system with no console errors; the HTML validates."
    )
  else
    out.push(
      "- [ ] The project builds and lints with 0 errors using the approved stack."
    )
  for (const item of dodItems) {
    if (!p.dod[item.id]) continue
    if (!o.full && item.id === "sitemap") {
      out.push(
        "- [ ] Every section in BRIEF.md → section 5 exists, in the listed order; nothing extra was added."
      )
      continue
    }
    const text =
      item.id === "contrast"
        ? `Text contrast is at least ${t.target}:1 (WCAG 2.2 ${p.a11y}); large text and interface outlines at least 3:1.`
        : item.en
    out.push(`- [ ] ${text}`)
  }
  if (p.motion !== "none")
    out.push(
      "- [ ] `prefers-reduced-motion` is honoured: movement is replaced with an instant state change."
    )
  if (p.scheme === "both")
    out.push(
      "- [ ] Both themes from DESIGN.md are implemented and checked for contrast."
    )
  out.push("")
  return out.join("\n")
}

export function tasksMd(p: Project, t: Tokens, o: PackOpts): string {
  const app = p.kind === "aplikacja"
  const stack = stacks.find((s) => s.id === p.stack)!
  const f = t.fonts
  const families = [
    ...new Set([f.display, f.body, f.mono].filter(Boolean)),
  ].join(", ")
  const act = activeBlocks(p)
  const out: string[] = []
  out.push(`# TASKS: ${projectName(p)}`)
  out.push("")
  out.push(
    "Work one phase at a time. At the end of a phase run the checks under “Done when”, tick the boxes, summarise what changed in Polish, then stop and wait for review."
  )
  out.push("")
  out.push("## Phase 0: Read and confirm (no code)")
  out.push("")
  out.push(
    "- [ ] Read the files in the order given in AGENTS.md → Source of truth"
  )
  out.push(
    "- [ ] Reply with a five-line summary of what you will build and for whom"
  )
  out.push(
    "- [ ] List contradictions and gaps between the files, and the questions from BRIEF.md → section 10"
  )
  if (p.stack === "auto")
    out.push("- [ ] Propose the stack and wait for approval")
  out.push("")
  out.push(
    "Done when: the user confirmed the summary and answered the blocking questions."
  )
  out.push("")
  out.push("## Phase 1: Foundations")
  out.push("")
  out.push(
    `- [ ] Scaffold the project${p.stack === "auto" ? " with the approved stack" : ` (${stack.name.replace(" + ", ", ").replace(", bez budowania", ", no build step")})`}`
  )
  out.push(
    "- [ ] Apply tokens/theme.css as the only source of colours, type, radii, spacing and motion"
  )
  out.push(`- [ ] Self-host ${families} (latin and latin-ext subsets)`)
  out.push(
    `- [ ] Build the layout shell: ${app ? "navigation, top bar, content area" : "header with navigation, footer, container and grid"}`
  )
  out.push(
    "- [ ] Add a token preview page that renders every colour, type level, radius, button and input state"
  )
  out.push("")
  out.push(
    `Done when: the token preview shows every token${p.scheme === "both" ? " in both themes" : ""} and matches DESIGN.md; ${stack.scripts ? "the build passes" : "the page opens without console errors"}.`
  )
  out.push("")
  out.push(`## Phase 2: ${app ? "Screens" : "Sections"} in SITEMAP.md order`)
  out.push("")
  for (const b of act)
    out.push(`- [ ] ${app ? "" : "/ · "}${blockById[b.id].name}`)
  for (const pg of p.pages)
    if (pg.name.trim())
      out.push(
        `- [ ] /${slug(pg.name)} · ${pg.name.trim()} (propose the sections first)`
      )
  out.push("")
  out.push(
    `Done when: every ${app ? "screen" : "section"} exists with the copy from CONTENT.md verbatim and its placeholders visible; nothing outside SITEMAP.md was added.`
  )
  out.push("")
  out.push("## Phase 3: Interaction and states")
  out.push("")
  out.push(
    `- [ ] The primary action${p.cta.trim() ? ` „${p.cta.trim()}”` : ""} works end to end (BRIEF.md → W-01)`
  )
  out.push(
    "- [ ] Forms: validation under the field, sending, success and error states"
  )
  out.push(
    "- [ ] Hover, focus, pressed and disabled states for every interactive element"
  )
  if (app)
    out.push("- [ ] Empty, loading and error states for every list and form")
  if (p.motion !== "none")
    out.push(
      "- [ ] Motion exactly as described in DESIGN.md → Motion & Micro-interaction"
    )
  if (p.scheme === "both")
    out.push(
      "- [ ] Second theme from DESIGN.md, following prefers-color-scheme"
    )
  out.push("")
  out.push(
    "Done when: every requirement in BRIEF.md → section 7 that concerns behaviour was demonstrated."
  )
  out.push("")
  out.push("## Phase 4: Responsive and accessibility pass")
  out.push("")
  out.push(
    "- [ ] Check 375, 768, 1280 and 1536px: no horizontal scroll, no clipped or overlapping text"
  )
  out.push(
    "- [ ] Keyboard walk-through: order, visible focus, skip link, menus and dialogs"
  )
  out.push(
    `- [ ] Contrast at least ${t.target}:1 for text; alt texts; one h1 per page; landmarks`
  )
  out.push(
    "- [ ] Polish typography: diacritics in every weight, no single-letter words at line ends"
  )
  out.push("")
  out.push(
    "Done when: each item was checked and the results reported, including anything that failed."
  )
  out.push("")
  out.push("## Phase 5: Final check")
  out.push("")
  if (p.dod.seo)
    out.push(
      "- [ ] Titles, descriptions, og:image, favicon, sitemap.xml and robots.txt"
    )
  if (p.dod.perf) out.push("- [ ] Lighthouse on mobile; fix anything below 90")
  if (p.dod.rodo)
    out.push(
      "- [ ] Privacy: consent before tracking, privacy-policy link next to every form"
    )
  out.push(
    "- [ ] Walk through AGENTS.md → Definition of done and BRIEF.md → section 7; report each item as pass or fail with evidence"
  )
  out.push(
    "- [ ] List every `[DO UZUPEŁNIENIA]` placeholder that is still open"
  )
  out.push("")
  out.push("Done when: the report is delivered. Do not deploy unless asked.")
  out.push("")
  void o
  return out.join("\n")
}

export function startMessage(p: Project, o: PackOpts): string {
  const kind = kinds.find((k) => k.id === p.kind)!
  const files = [
    "AGENTS.md",
    "BRIEF.md",
    ...(o.full ? ["SITEMAP.md", "CONTENT.md"] : []),
    "DESIGN.md",
    ...(o.full
      ? ["tokens/", ...(o.refs ? ["references/"] : []), "TASKS.md"]
      : []),
  ]
  const lines = [
    `You are building ${kind.en} called “${projectName(p)}”. The full specification is in these files: ${files.join(", ")}.`,
    "",
    "Before writing any code:",
    "1. Read the files in the order listed in AGENTS.md → Source of truth.",
    "2. Reply with: (a) a five-line summary of what you will build and for whom, (b) every contradiction or gap you found between the files, (c) the questions that block the first phase, including those in BRIEF.md → section 10. Do not resolve conflicts by guessing; ask.",
    "3. State the fonts and colour roles you took from DESIGN.md, so I can confirm you read the tokens.",
    "",
    o.full
      ? "Then work strictly phase by phase from TASKS.md:"
      : "Then work in phases: foundations and tokens, sections in the order from BRIEF.md → section 5, interaction and states, responsive and accessibility pass, final check.",
    `- Implement only the current phase. At the end run the checks ${o.full ? "under “Done when” and " : ""}from AGENTS.md → Definition of done${o.full ? ", tick the boxes in TASKS.md" : ""}, then STOP and wait for my review.`,
    `- Use the copy from ${o.full ? "CONTENT.md" : "BRIEF.md → Załącznik: treści"} verbatim, in Polish. Keep every [DO UZUPEŁNIENIA: …] placeholder visible.`,
    "- Use only the tokens from DESIGN.md. Never invent colours, sizes, sections or facts.",
    "",
    "Reply to me in Polish.",
  ]
  return lines.join("\n")
}

export function promptMd(p: Project, o: PackOpts): string {
  const tool = tools.find((x) => x.id === p.tool)!
  const out: string[] = []
  out.push(`# PROMPT: ${projectName(p)}`)
  out.push("")
  out.push("## Jak użyć pakietu")
  out.push("")
  if (p.tool === "chat") {
    out.push(
      "1. W generatorze wybierz „Jeden dokument do czatu” i skopiuj całość: pliki są na górze, polecenie na końcu."
    )
    out.push(
      "2. Wklej to jako pierwszą wiadomość w narzędziu (v0, Lovable, Bolt lub czat z modelem)."
    )
    out.push(
      "3. Przeczytaj streszczenie i pytania, odpowiedz na nie, dopiero potem zatwierdź pierwszą fazę."
    )
    out.push(
      "4. Jeśli narzędzie ma pole stałej wiedzy o projekcie, wklej tam BRIEF.md i DESIGN.md."
    )
  } else {
    out.push("1. Utwórz pusty folder projektu i rozpakuj do niego ten pakiet.")
    out.push(
      `2. Otwórz folder w narzędziu: ${tool.name}. ${p.tool === "claude-code" ? "Reguły wczyta z pliku CLAUDE.md, który importuje AGENTS.md." : p.tool === "gemini" ? "Reguły wczyta z pliku GEMINI.md, który importuje AGENTS.md." : "Reguły wczyta z pliku AGENTS.md."}`
    )
    out.push("3. Wklej wiadomość z bloku poniżej jako pierwszą.")
    out.push(
      "4. Przeczytaj streszczenie i pytania agenta, odpowiedz na nie, dopiero potem zatwierdź pierwszą fazę."
    )
  }
  out.push("")
  out.push(
    "Po każdej fazie agent się zatrzymuje. Sprawdź wynik, zgłoś poprawki i dopiero wtedy pozwól iść dalej."
  )
  out.push("")
  out.push("## Wiadomość startowa")
  out.push("")
  out.push("```text")
  out.push(startMessage(p, o))
  out.push("```")
  out.push("")
  out.push("## Zmiany w trakcie pracy")
  out.push("")
  out.push(
    "Gdy zmienia się decyzja, popraw ją w pliku, w którym mieszka (zakres w BRIEF.md, wygląd w DESIGN.md, teksty w CONTENT.md), i poproś agenta o ponowne przeczytanie tego pliku. Jedna decyzja ma jedno miejsce."
  )
  out.push("")
  return out.join("\n")
}

export const adapterMd = () => "@AGENTS.md\n"

export const copilotMd = (p: Project) =>
  [
    `# ${projectName(p)}`,
    "",
    "Project instructions live in `AGENTS.md` at the repository root. Read it first and follow its “Source of truth” order.",
    "All user-facing copy is Polish (pl-PL). Use only the design tokens from `DESIGN.md`.",
    "",
  ].join("\n")
