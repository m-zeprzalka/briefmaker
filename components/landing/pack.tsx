import { SectionHead } from "@/components/landing/section"

const files: [file: string, what: string, who: string, lang: string][] = [
  [
    "AGENTS.md",
    "Reguły, kolejność czytania plików i definicja „gotowe”",
    "Agent, w każdej sesji",
    "EN",
  ],
  [
    "CLAUDE.md · GEMINI.md",
    "Jedna linia: import pliku AGENTS.md",
    "Claude Code, Gemini CLI",
    "—",
  ],
  [
    "BRIEF.md",
    "Cel, odbiorca, zakres i kryteria akceptacji",
    "Agent i klient",
    "PL",
  ],
  [
    "SITEMAP.md",
    "Strony i sekcje w kolejności budowy, każda z celem",
    "Agent i klient",
    "PL",
  ],
  ["CONTENT.md", "Gotowe teksty, mikroteksty i SEO", "Agent i klient", "PL"],
  [
    "DESIGN.md",
    "Tokeny oraz zasady wyglądu, ruchu i języka",
    "Agent, przed projektowaniem",
    "EN",
  ],
  [
    "tokens/theme.css · tokens.json",
    "Te same tokeny dla kodu i narzędzi projektowych",
    "Kod, Figma",
    "—",
  ],
  [
    "TASKS.md",
    "Fazy pracy z warunkiem zakończenia każdej",
    "Agent, faza po fazie",
    "EN",
  ],
  [
    "PROMPT.md",
    "Instrukcja użycia i pierwsza wiadomość do agenta",
    "Ty, na początku",
    "PL · EN",
  ],
]

const rules = [
  [
    "Jeden plik reguł",
    "AGENTS.md czytają Codex, Cursor i GitHub Copilot. Claude Code i Gemini CLI dostają jednolinijkowy adapter. Nie ma pięciu kopii, które z czasem zaczną sobie przeczyć.",
  ],
  [
    "Krótko i sprawdzalnie",
    "Plik wczytywany w każdej sesji mieści się w 150 liniach. Zamiast „ładnie” są wartości, zamiast „starannie” jest lista do odhaczenia.",
  ],
  [
    "Braki zostają widoczne",
    "Puste pole zamienia się w znacznik [DO UZUPEŁNIENIA] i w pytanie, które agent zada na początku. Nie wypełni go zmyślonym tekstem.",
  ],
  [
    "Zgodnie ze specyfikacją",
    "DESIGN.md trzyma się otwartej specyfikacji Google Labs w wersji alpha: tokeny w YAML i dziesięć sekcji w ustalonej kolejności.",
  ],
]

export function Pack() {
  return (
    <section
      id="pakiet"
      className="border-t border-line py-[clamp(72px,12vh,150px)]"
    >
      <div className="shell">
        <SectionHead
          n="04"
          label="Pakiet"
          title="Każda decyzja ma jedno miejsce."
          lead="Wygląd i ton są w DESIGN.md, teksty w CONTENT.md, zakres w BRIEF.md. AGENTS.md niczego nie powtarza, tylko wskazuje, gdzie czego szukać. Zmieniasz jedną rzecz w jednym pliku."
        />

        <div className="mt-[clamp(40px,7vh,84px)] grid grid-cols-1 gap-x-6 md:grid-cols-12">
          <div className="md:col-span-9 md:col-start-4">
            <div
              role="table"
              aria-label="Pliki w pakiecie"
              className="border-t border-line-strong"
            >
              <div
                role="row"
                className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1fr)_56px] gap-6 border-b border-line py-3 label-mono text-[10.5px] text-muted-foreground md:grid"
              >
                <span role="columnheader">Plik</span>
                <span role="columnheader">Co zawiera</span>
                <span role="columnheader">Kto czyta</span>
                <span role="columnheader">Język</span>
              </div>
              {files.map(([file, what, who, lang]) => (
                <div
                  key={file}
                  role="row"
                  className="grid grid-cols-1 gap-x-6 gap-y-1 border-b border-line py-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_minmax(0,1fr)_56px] md:items-baseline"
                >
                  <span role="cell" className="font-mono text-[14px]">
                    {file}
                  </span>
                  <span role="cell" className="text-[16px]">
                    {what}
                  </span>
                  <span
                    role="cell"
                    className="text-[14.5px] text-muted-foreground"
                  >
                    {who}
                  </span>
                  <span
                    role="cell"
                    className="font-mono text-[12px] text-muted-foreground max-md:hidden"
                  >
                    {lang}
                  </span>
                </div>
              ))}
            </div>

            <ul className="mt-[clamp(40px,6vh,72px)] grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2">
              {rules.map(([title, text], i) => (
                <li key={title} className="border-t border-line pt-5">
                  <p className="font-mono text-[11px] text-signal-text tnum">
                    0{i + 1}
                  </p>
                  <h3 className="mt-3 display-3">{title}</h3>
                  <p className="mt-3 max-w-[46ch] text-[16px] leading-normal text-muted-foreground">
                    {text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
