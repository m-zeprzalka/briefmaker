"use client"

import { useState } from "react"
import { SectionHead } from "@/components/landing/section"
import { cn } from "@/lib/utils"

const stages = [
  {
    name: "Pomysł",
    by: "Ty",
    files: [],
    steps: "Projekt",
    text: "Zdanie, od którego wszystko się zaczyna: co to jest i dla kogo. Jeśli nie mieści się w jednym zdaniu, celów jest za dużo.",
  },
  {
    name: "Brief",
    by: "Ty",
    files: ["BRIEF.md"],
    steps: "Cel",
    text: "Odbiorca, główna akcja, mierzalny cel i lista rzeczy, których nie robimy. Bez słowa o technologii.",
  },
  {
    name: "Struktura",
    by: "Ty",
    files: ["SITEMAP.md"],
    steps: "Struktura",
    text: "Sekcje w kolejności, każda z własnym celem. Czego nie ma na liście, to nie powstanie.",
  },
  {
    name: "Treść",
    by: "Ty",
    files: ["CONTENT.md"],
    steps: "Treść",
    text: "Prawdziwe teksty i ton głosu. Braki zostają widoczne, zamiast zamienić się w zmyślone zdania.",
  },
  {
    name: "Wygląd",
    by: "Ty",
    files: ["DESIGN.md", "tokens/"],
    steps: "Kierunek, Kolor, Typografia, Forma",
    text: "Kolory, kroje, odstępy, kształty i ruch zapisane jako tokeny, z uzasadnieniem, jak ich używać.",
  },
  {
    name: "Instrukcje",
    by: "Generator",
    files: ["AGENTS.md", "TASKS.md", "PROMPT.md"],
    steps: "Technologia, Jakość, Pakiet",
    text: "Reguły, fazy pracy i definicja „gotowe”. Generator składa je z twoich decyzji i sprawdza spójność.",
  },
  {
    name: "Kod",
    by: "Agent AI",
    files: [],
    steps: "",
    text: "Agent czyta pliki, zadaje pytania i buduje fazami. Po każdej fazie zatrzymuje się i czeka na akceptację.",
  },
  {
    name: "Adres",
    by: "Agent AI i Ty",
    files: [],
    steps: "",
    text: "Publikacja. Przechodzisz listę „gotowe” punkt po punkcie i decydujesz, czy strona idzie w świat.",
  },
]

export function Process() {
  const [on, setOn] = useState(1)
  const s = stages[on]
  return (
    <section
      id="proces"
      className="border-t border-line py-[clamp(72px,12vh,150px)]"
    >
      <div className="shell">
        <SectionHead
          n="01"
          label="Proces"
          title="Strona powstaje w ośmiu krokach. Sześć z nich to decyzje."
          lead="Kod i publikację agent AI wykona szybko. O jakości wyniku przesądza to, co dostanie wcześniej. Kreator prowadzi przez pierwsze sześć kroków."
        />

        <div className="mt-[clamp(40px,7vh,84px)]">
          <div className="mb-3 hidden grid-cols-8 gap-2 label-mono text-[10.5px] text-muted-foreground lg:grid">
            <span className="col-span-6 border-t border-signal-text/60 pt-2 text-signal-text">
              W kreatorze
            </span>
            <span className="col-span-2 border-t border-line-strong pt-2">
              Po pobraniu pakietu
            </span>
          </div>
          <ol
            role="tablist"
            aria-label="Etapy powstawania strony"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8"
          >
            {stages.map((st, i) => {
              const active = i === on
              return (
                <li key={st.name} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setOn(i)}
                    onMouseEnter={() => setOn(i)}
                    onFocus={() => setOn(i)}
                    className={cn(
                      "flex h-full w-full flex-col justify-between gap-8 rounded-[16px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      active
                        ? "border-signal bg-signal text-signal-foreground"
                        : "border-line hover:border-line-strong"
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-[11px] tnum",
                        active ? "opacity-70" : "text-muted-foreground"
                      )}
                    >
                      0{i + 1}
                    </span>
                    <span>
                      <span className="block text-[clamp(18px,1.5vw,24px)] leading-none font-medium tracking-[-0.02em]">
                        {st.name}
                      </span>
                      <span
                        className={cn(
                          "mt-2 block label-mono text-[10px]",
                          active ? "opacity-70" : "text-muted-foreground"
                        )}
                      >
                        {st.by}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>

          <div
            role="tabpanel"
            aria-live="polite"
            className="mt-2 grid grid-cols-1 gap-x-10 gap-y-6 rounded-[16px] border border-line bg-surface p-6 md:grid-cols-12 md:p-8"
          >
            <p className="thesis md:col-span-8">{s.text}</p>
            <dl className="flex flex-col gap-4 text-[15px] md:col-span-4">
              <div>
                <dt className="label-mono text-[10.5px] text-muted-foreground">
                  Kto decyduje
                </dt>
                <dd className="mt-1">{s.by}</dd>
              </div>
              {s.files.length > 0 && (
                <div>
                  <dt className="label-mono text-[10.5px] text-muted-foreground">
                    Powstaje
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {s.files.map((f) => (
                      <span
                        key={f}
                        className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[12px]"
                      >
                        {f}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {s.steps && (
                <div>
                  <dt className="label-mono text-[10.5px] text-muted-foreground">
                    Kroki kreatora
                  </dt>
                  <dd className="mt-1">{s.steps}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
