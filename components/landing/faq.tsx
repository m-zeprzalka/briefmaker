import { PlusIcon } from "lucide-react"
import { SectionHead } from "@/components/landing/section"

const items: [string, React.ReactNode][] = [
  [
    "Z jakimi narzędziami to działa?",
    "Z każdym, które czyta pliki z folderu projektu: Claude Code, Cursor, Codex, GitHub Copilot i Gemini CLI. Dla narzędzi czatowych, takich jak v0, Lovable czy Bolt, kreator składa jeden dokument do wklejenia: pliki są na górze, polecenie na końcu.",
  ],
  [
    "Czy pakiet gwarantuje dobrą stronę?",
    <>
      Nie. Badanie zespołu z ETH Zürich (
      <a
        href="https://arxiv.org/abs/2602.11988"
        target="_blank"
        rel="noopener"
        className="underline underline-offset-4 hover:text-foreground"
      >
        arXiv 2602.11988
      </a>
      ) pokazuje, że samo dodanie plików instrukcji nie poprawia wyników, a
      podnosi koszt pracy agenta średnio o ponad 20%. Pomagają konkretne
      decyzje, których model sam by nie podjął: wartości, zakazy, treści i
      kryteria. Dlatego pakiet jest krótki i składa się z decyzji.
    </>,
  ],
  [
    "Gdzie trafiają moje dane?",
    "Nigdzie. Kreator działa w przeglądarce, nie ma kont ani serwera, a projekt zapisuje się lokalnie na tym urządzeniu. Link do projektu przenosi dane w samym adresie. Kroje pisma są serwowane z tej samej strony; tylko własny krój wpisany w widoku Pro pobiera się z Google Fonts.",
  ],
  [
    "Dlaczego część plików jest po angielsku?",
    "AGENTS.md, DESIGN.md i TASKS.md są po angielsku, bo w tej postaci czytają je narzędzia i linter. Każdy z nich zawiera regułę, że treści dla użytkownika powstają po polsku. BRIEF, SITEMAP i CONTENT są po polsku, żeby klient mógł je przeczytać i zatwierdzić.",
  ],
  [
    "Czym to się różni od długiego promptu?",
    "Prompt znika po pierwszej wiadomości. Pliki zostają w projekcie: agent wraca do nich w każdej sesji, a ty poprawiasz jedną decyzję w jednym miejscu, zamiast pisać wszystko od nowa.",
  ],
  [
    "Czy mogę potem poprawiać pliki ręcznie?",
    "Tak, to zwykły Markdown. Projekt można też pobrać jako projekt.json i wczytać ponownie w widoku Pro. Po ręcznych zmianach w DESIGN.md warto uruchomić oficjalny linter: npx @google/design.md lint DESIGN.md.",
  ],
]

export function Faq() {
  return (
    <section
      id="pytania"
      className="border-t border-line py-[clamp(72px,12vh,150px)]"
    >
      <div className="shell">
        <SectionHead n="05" label="Pytania" title="Zanim zaczniesz." />
        <div className="mt-[clamp(40px,7vh,84px)] grid grid-cols-1 gap-x-6 md:grid-cols-12">
          <div className="border-t border-line-strong md:col-span-9 md:col-start-4">
            {items.map(([q, a]) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(19px,1.7vw,27px)] leading-tight font-medium tracking-[-0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong transition-transform duration-200 group-open:rotate-45">
                    <PlusIcon className="size-4" />
                  </span>
                </summary>
                <p className="max-w-[64ch] pb-7 text-[17px] leading-[1.55] text-muted-foreground">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
