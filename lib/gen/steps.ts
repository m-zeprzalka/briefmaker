import { missingCopy } from "@/lib/gen/files/brief"
import type { Project } from "@/lib/gen/model"

export type StepId =
  | "projekt"
  | "cel"
  | "struktura"
  | "tresc"
  | "kierunek"
  | "kolor"
  | "typografia"
  | "forma"
  | "technologia"
  | "jakosc"
  | "pakiet"

export type Phase = "Brief" | "Wygląd" | "Budowa" | "Pakiet"

export type Step = {
  id: StepId
  phase: Phase
  name: string
  title: string
  lead: string
  /** Files this step writes into; the first one opens in the preview. */
  files: string[]
}

export const steps: Step[] = [
  {
    id: "projekt",
    phase: "Brief",
    name: "Projekt",
    title: "Co budujemy?",
    lead: "Typ projektu ustawia punkt startu: listę sekcji, główną akcję i kolejność pracy. Wszystko zmienisz później.",
    files: ["BRIEF.md", "AGENTS.md"],
  },
  {
    id: "cel",
    phase: "Brief",
    name: "Cel",
    title: "Po co i dla kogo?",
    lead: "Cztery odpowiedzi, od których zależy reszta. Krótko i konkretnie: liczby zamiast przymiotników.",
    files: ["BRIEF.md"],
  },
  {
    id: "struktura",
    phase: "Brief",
    name: "Struktura",
    title: "Z czego się składa?",
    lead: "Włącz tylko to, co ma cel. Kolejność na liście to kolejność na stronie i kolejność budowy.",
    files: ["SITEMAP.md", "BRIEF.md"],
  },
  {
    id: "tresc",
    phase: "Brief",
    name: "Treść",
    title: "Co mówi i jakim tonem?",
    lead: "Wpisz to, co już wiesz. Puste pola trafią do plików jako widoczne braki, których agent nie wypełni zmyślonym tekstem.",
    files: ["CONTENT.md", "DESIGN.md"],
  },
  {
    id: "kierunek",
    phase: "Wygląd",
    name: "Kierunek",
    title: "Jakie ma sprawiać wrażenie?",
    lead: "Kierunek to gotowy zestaw decyzji: kolory, kroje, kształty i ruch. Wybierz najbliższy i dostrój go w kolejnych krokach.",
    files: ["DESIGN.md"],
  },
  {
    id: "kolor",
    phase: "Wygląd",
    name: "Kolor",
    title: "Jakie ma kolory?",
    lead: "Podajesz kolor marki i akcent. Tła, teksty i obrysy generator wylicza sam i od razu sprawdza kontrast.",
    files: ["DESIGN.md", "tokens/theme.css"],
  },
  {
    id: "typografia",
    phase: "Wygląd",
    name: "Typografia",
    title: "Jakim krojem mówi?",
    lead: "Para krojów i skala. Na liście są tylko kroje z pełnym zestawem polskich znaków.",
    files: ["DESIGN.md", "tokens/theme.css"],
  },
  {
    id: "forma",
    phase: "Wygląd",
    name: "Forma",
    title: "Układ, kształt i ruch",
    lead: "Ile powietrza, jak ostre krawędzie, skąd bierze się głębia i co się porusza.",
    files: ["DESIGN.md"],
  },
  {
    id: "technologia",
    phase: "Budowa",
    name: "Technologia",
    title: "Kto i czym to zbuduje?",
    lead: "Narzędzie decyduje o tym, jak przekazać pakiet. Technologia trafia do reguł agenta.",
    files: ["AGENTS.md", "PROMPT.md"],
  },
  {
    id: "jakosc",
    phase: "Budowa",
    name: "Jakość",
    title: "Kiedy uznamy, że gotowe?",
    lead: "Lista, którą agent odhacza przed oddaniem pracy. Każdy punkt da się sprawdzić.",
    files: ["AGENTS.md", "TASKS.md", "BRIEF.md"],
  },
  {
    id: "pakiet",
    phase: "Pakiet",
    name: "Pakiet",
    title: "Pakiet gotowy do pracy",
    lead: "Sprawdź uwagi, pobierz pliki i wklej pierwszą wiadomość. Agent zaczyna od pytań, potem pracuje fazami.",
    files: ["PROMPT.md"],
  },
]

export const stepIndex = (id: StepId) => steps.findIndex((s) => s.id === id)
export const stepById = (id: StepId) => steps[stepIndex(id)]

export type StepStatus = "empty" | "partial" | "done"

/** A step counts as done when its key decisions differ from "nothing entered yet". */
export function stepStatus(
  p: Project,
  id: StepId,
  visited: StepId[]
): StepStatus {
  const seen = visited.includes(id)
  const filled = (...v: string[]) => v.filter((x) => x.trim()).length
  switch (id) {
    case "projekt":
      return p.name.trim() ? "done" : seen ? "partial" : "empty"
    case "cel": {
      const n = filled(p.oneLiner, p.audience, p.cta)
      return n === 3 ? "done" : n || seen ? "partial" : "empty"
    }
    case "tresc": {
      const c = missingCopy(p)
      return c.filled === c.total
        ? "done"
        : c.filled || seen
          ? "partial"
          : "empty"
    }
    default:
      return seen ? "done" : "empty"
  }
}
