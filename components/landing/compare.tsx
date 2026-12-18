"use client"

import { CheckIcon, HelpCircleIcon } from "lucide-react"
import { useMemo } from "react"
import { Scaled } from "@/components/gen/preview/scaled"
import { SitePreview } from "@/components/gen/preview/site"
import { SectionHead } from "@/components/landing/section"
import { deriveTokens } from "@/lib/gen/derive"
import { exampleProject } from "@/lib/gen/example"
import { useFamilies } from "@/lib/gen/fonts"

const guesses = [
  "kto jest odbiorcą i po co wchodzi",
  "jakie sekcje i w jakiej kolejności",
  "teksty, liczby i opinie",
  "kolory i kroje",
  "co znaczy „nowoczesna”",
  "kiedy praca jest skończona",
]

const knows: [string, string][] = [
  ["BRIEF.md", "dla kogo, po co i co jest poza zakresem"],
  ["SITEMAP.md", "z jakich sekcji składa się strona"],
  ["CONTENT.md", "co dokładnie napisać i czego brakuje"],
  ["DESIGN.md", "jakich kolorów, krojów i odstępów użyć"],
  ["AGENTS.md", "czego nie robić i w jakiej kolejności czytać"],
  ["TASKS.md", "po czym poznać koniec każdej fazy"],
]

/** What a one-line prompt tends to return: the defaults a model reaches for when nothing is decided. */
function GenericPage() {
  const card = {
    background: "#fff",
    borderRadius: 16,
    padding: 32,
    boxShadow: "0 10px 30px rgb(80 60 200 / 0.12)",
    textAlign: "center" as const,
  }
  return (
    <div
      style={{
        width: 1280,
        fontFamily: "Arial, Helvetica, sans-serif",
        background: "#fff",
        color: "#1f2937",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "22px 64px",
        }}
      >
        <b style={{ fontSize: 22 }}>Logo</b>
        <span
          style={{ display: "flex", gap: 32, fontSize: 16, color: "#6b7280" }}
        >
          <span>Start</span>
          <span>O nas</span>
          <span>Usługi</span>
          <span>Kontakt</span>
        </span>
      </div>
      <div
        style={{
          padding: "96px 64px 110px",
          textAlign: "center",
          color: "#fff",
          background: "linear-gradient(135deg, #6366f1, #a855f7 55%, #ec4899)",
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>
          Witamy na naszej stronie
        </div>
        <div
          style={{
            margin: "22px auto 0",
            maxWidth: 640,
            fontSize: 21,
            opacity: 0.9,
          }}
        >
          Nowoczesne rozwiązania dopasowane do Twoich potrzeb. Odkryj nową
          jakość już dziś.
        </div>
        <div
          style={{
            marginTop: 36,
            display: "flex",
            gap: 16,
            justifyContent: "center",
          }}
        >
          <span
            style={{
              padding: "16px 30px",
              borderRadius: 999,
              background: "#fff",
              color: "#6366f1",
              fontWeight: 700,
            }}
          >
            Dowiedz się więcej
          </span>
          <span
            style={{
              padding: "16px 30px",
              borderRadius: 999,
              border: "2px solid #fff",
              fontWeight: 700,
            }}
          >
            Kontakt
          </span>
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 28,
          padding: "72px 64px",
          background: "#f5f3ff",
        }}
      >
        {["🚀", "✨", "💡"].map((e, i) => (
          <div key={e} style={card}>
            <div style={{ fontSize: 44 }}>{e}</div>
            <div style={{ marginTop: 14, fontSize: 22, fontWeight: 700 }}>
              {["Szybkość", "Jakość", "Innowacja"][i]}
            </div>
            <div style={{ marginTop: 10, fontSize: 16, color: "#6b7280" }}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Compare() {
  const { p, t } = useMemo(() => {
    const p = exampleProject("klient")
    return { p, t: deriveTokens(p) }
  }, [])
  useFamilies([t.fonts.display, t.fonts.body])

  return (
    <section
      id="roznica"
      className="border-t border-line py-[clamp(72px,12vh,150px)]"
    >
      <div className="shell">
        <SectionHead
          n="02"
          label="Różnica"
          title="To samo zlecenie, dwa wejścia."
          lead="Model wypełnia każdą lukę najczęstszym rozwiązaniem ze swoich danych. Im mniej dostaje, tym bardziej wynik przypomina wszystkie inne strony."
        />

        <div className="mt-[clamp(40px,7vh,84px)] grid grid-cols-1 gap-5 lg:grid-cols-2">
          <article className="flex flex-col rounded-[20px] border border-line bg-surface">
            <div className="p-6 md:p-8">
              <p className="label-mono text-muted-foreground">
                Wejście: jedno zdanie
              </p>
              <p className="mt-4 rounded-[14px] border border-line-strong bg-background px-4 py-3.5 font-mono text-[14.5px]">
                Zrób nowoczesną stronę dla palarni kawy.
              </p>
              <p className="mt-6 label-mono text-[10.5px] text-muted-foreground">
                Model zgaduje
              </p>
              <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {guesses.map((g) => (
                  <li
                    key={g}
                    className="flex items-start gap-2.5 border-b border-line py-2.5 text-[15px] text-muted-foreground"
                  >
                    <HelpCircleIcon className="mt-0.5 size-4 shrink-0" /> {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-auto px-6 pb-0 md:px-8">
              <Scaled
                width={1280}
                className="h-[clamp(220px,26vw,400px)] overflow-hidden rounded-t-[14px] border border-b-0 border-line-strong"
              >
                <GenericPage />
              </Scaled>
            </div>
          </article>

          <article className="flex flex-col rounded-[20px] border border-signal-text/50 bg-surface">
            <div className="p-6 md:p-8">
              <p className="label-mono text-signal-text">
                Wejście: pakiet plików
              </p>
              <p className="mt-4 rounded-[14px] border border-line-strong bg-background px-4 py-3.5 font-mono text-[14.5px]">
                Przeczytaj AGENTS.md i zacznij od pytań.
              </p>
              <p className="mt-6 label-mono text-[10.5px] text-muted-foreground">
                Model wie
              </p>
              <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {knows.map(([file, what]) => (
                  <li
                    key={file}
                    className="flex items-start gap-2.5 border-b border-line py-2.5 text-[15px]"
                  >
                    <CheckIcon
                      className="mt-0.5 size-4 shrink-0 text-signal-text"
                      strokeWidth={2.6}
                    />
                    <span>
                      {what}{" "}
                      <span className="font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
                        {file}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-auto px-6 pb-0 md:px-8">
              <Scaled
                width={1280}
                className="h-[clamp(220px,26vw,400px)] overflow-hidden rounded-t-[14px] border border-b-0 border-line-strong"
              >
                <SitePreview p={p} t={t} vp="desktop" />
              </Scaled>
            </div>
          </article>
        </div>
        <p className="mt-5 max-w-[70ch] text-[14.5px] text-muted-foreground">
          Podglądy są ilustracją. Pakiet nie gwarantuje dobrej strony: zmniejsza
          liczbę decyzji, które model podejmuje za ciebie, i daje listę, według
          której sprawdzisz wynik.
        </p>
      </div>
    </section>
  )
}
