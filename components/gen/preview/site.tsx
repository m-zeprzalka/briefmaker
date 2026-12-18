"use client"

import "./site.css"

import { memo, type CSSProperties } from "react"
import { blockById, type BlockId } from "@/lib/gen/catalog"
import { modeColors, stackOf, type Mode, type Tokens } from "@/lib/gen/derive"
import { activeBlocks, type BlockState, type Project } from "@/lib/gen/model"

export type Viewport = "desktop" | "phone"

/** Text the user wrote, or a faint stand-in that names what belongs here. */
function T({ v, ghost }: { v?: string; ghost: string }) {
  return v?.trim() ? <>{v.trim()}</> : <span className="sp-ghost">{ghost}</span>
}

/** "Tytuł: zdanie" → both parts; anything else is a title only. */
function pair(text: string | undefined, sep = ":"): [string, string] {
  const s = text?.trim() ?? ""
  const i = s.indexOf(sep)
  if (i < 1 || i > s.length - 2) return [s, ""]
  return [s.slice(0, sep === "?" ? i + 1 : i).trim(), s.slice(i + 1).trim()]
}

function Media({
  kind,
  label,
  letter,
}: {
  kind: Project["imagery"]
  label: string
  letter: string
}) {
  if (kind === "type")
    return (
      <div className="sp-media" data-kind="type" aria-hidden>
        {letter}
      </div>
    )
  if (kind === "product")
    return (
      <div className="sp-media" data-kind="product" aria-hidden>
        <div className="sp-ui">
          <div className="sp-bar" style={{ width: "42%" }} />
          <div className="sp-bar" style={{ width: "88%" }} />
          <div className="sp-bar" style={{ width: "70%" }} />
          <div
            className="sp-bar"
            style={{ width: "34%", background: "var(--pr)", height: 18 }}
          />
        </div>
        <span className="sp-media-note">Zrzut produktu</span>
      </div>
    )
  return (
    <div className="sp-media" data-kind={kind} aria-hidden>
      <span className="sp-media-note">
        {kind === "photo" ? `Zdjęcie: ${label}` : `Ilustracja: ${label}`}
      </span>
    </div>
  )
}

type Ctx = { p: Project; b: BlockState; letter: string }

function Head({
  label,
  title,
  ghost,
}: {
  label: string
  title?: string
  ghost?: string
}) {
  return (
    <div className="sp-head">
      <span className="sp-label">{label}</span>
      {(title !== undefined || ghost) && (
        <h2 className="sp-h2">
          <T v={title} ghost={ghost ?? label} />
        </h2>
      )}
    </div>
  )
}

function Items({
  ctx,
  keys,
  ghost,
  cols,
  numbered,
}: {
  ctx: Ctx
  keys: string[]
  ghost: string
  cols: string
  numbered?: boolean
}) {
  return (
    <div className={`sp-grid ${cols}`}>
      {keys.map((k, i) => {
        const [title, body] = pair(ctx.b.copy[k])
        return (
          <div key={k} className="sp-card sp-stack">
            {numbered && <span className="sp-num">{i + 1}</span>}
            <h3 className="sp-h3">
              <T v={title} ghost={`${ghost} ${i + 1}`} />
            </h3>
            <p className="sp-p">
              <T
                v={body && body[0].toUpperCase() + body.slice(1)}
                ghost="Jedno zdanie, które to rozwija."
              />
            </p>
          </div>
        )
      })}
    </div>
  )
}

const sections: Partial<Record<BlockId, (ctx: Ctx) => React.ReactNode>> = {
  trust: ({ p, b }) => {
    const items = (b.copy.items || p.proof)
      .split(/[·|•]/)
      .map((s) => s.trim())
      .filter(Boolean)
    return (
      <div className="sp-trust">
        {(items.length ? items : ["Dowód 1", "Dowód 2", "Dowód 3"]).map(
          (it, i) => (
            <span
              key={i}
              className={`sp-strong${items.length ? "" : "sp-ghost"}`}
            >
              {it}
            </span>
          )
        )}
      </div>
    )
  },
  problem: ({ b }) => (
    <div className="sp-grid sp-g2">
      <h2 className="sp-h2">
        <T v={b.copy.title} ghost="Problem, nazwany słowami odbiorcy" />
      </h2>
      <p className="sp-lead">
        <T
          v={b.copy.body}
          ghost="Dwa, trzy zdania o sytuacji, w której jest odbiorca, zanim pojawi się rozwiązanie."
        />
      </p>
    </div>
  ),
  benefits: (ctx) => (
    <>
      <Head label="Korzyści" />
      <Items ctx={ctx} keys={["b1", "b2", "b3"]} ghost="Korzyść" cols="sp-g3" />
    </>
  ),
  features: (ctx) => (
    <>
      <Head label="Oferta" />
      <Items
        ctx={ctx}
        keys={["f1", "f2", "f3", "f4"]}
        ghost="Pozycja"
        cols="sp-g2"
      />
    </>
  ),
  steps: (ctx) => (
    <>
      <Head label="Jak to działa" />
      <Items
        ctx={ctx}
        keys={["s1", "s2", "s3"]}
        ghost="Krok"
        cols="sp-g3"
        numbered
      />
    </>
  ),
  showcase: ({ p, b, letter }) => (
    <>
      <Head
        label="Realizacje"
        title={b.copy.title}
        ghost="Wybrane realizacje"
      />
      <div className="sp-grid sp-g3">
        {["i1", "i2", "i3"].map((k, i) => {
          const [title, body] = pair(b.copy[k], ",")
          return (
            <div key={k} className="sp-stack">
              <Media kind={p.imagery} label="realizacja" letter={letter} />
              <h3 className="sp-h3" style={{ marginTop: 8 }}>
                <T v={title} ghost={`Pozycja ${i + 1}`} />
              </h3>
              {body && <p className="sp-sm">{body}</p>}
            </div>
          )
        })}
      </div>
    </>
  ),
  testimonials: ({ b }) => (
    <>
      <Head label="Opinie" />
      <div className="sp-grid sp-g2">
        {["q1", "q2"].map((k, i) => {
          const m = /^[„"]?(.+?)[”"]\s*[,–-]?\s*(.*)$/.exec(
            b.copy[k]?.trim() ?? ""
          )
          return (
            <figure key={k} className="sp-card sp-stack" style={{ gap: 18 }}>
              <blockquote className="sp-quote">
                <T
                  v={m ? `„${m[1]}”` : b.copy[k]}
                  ghost={`„Prawdziwa opinia ${i + 1}”`}
                />
              </blockquote>
              <figcaption className="sp-sm">
                <T v={m?.[2]} ghost="Imię, rola" />
              </figcaption>
            </figure>
          )
        })}
      </div>
    </>
  ),
  pricing: ({ p, b }) => (
    <>
      <Head label="Cennik" />
      <div className="sp-grid sp-g3">
        {["p1", "p2", "p3"].map((k, i) => {
          const [title, body] = pair(b.copy[k])
          return (
            <div
              key={k}
              className={`sp-card sp-stack${i === 1 ? "sp-price-on" : ""}`}
              style={{ gap: 16 }}
            >
              <div className="sp-row">
                <span className="sp-label">
                  <T v={title} ghost={`Wariant ${i + 1}`} />
                </span>
                {i === 1 && <span className="sp-badge">Polecany</span>}
              </div>
              <div className="sp-h3">
                <T v={body} ghost="Cena i zakres" />
              </div>
              <span className={`sp-btn${i === 1 ? "" : "sp-btn-2"}`}>
                <T v={p.cta} ghost="Główna akcja" />
              </span>
            </div>
          )
        })}
      </div>
    </>
  ),
  about: ({ p, b, letter }) => (
    <div className="sp-grid sp-g2" style={{ alignItems: "center" }}>
      <Media kind={p.imagery} label="zespół lub miejsce" letter={letter} />
      <div className="sp-stack" style={{ gap: 18 }}>
        <span className="sp-label">O nas</span>
        <h2 className="sp-h2">
          <T v={b.copy.title} ghost="Kto za tym stoi" />
        </h2>
        <p className="sp-p">
          <T
            v={b.copy.body}
            ghost="Fakty: od kiedy, ile projektów, jak wygląda współpraca. Trzy, cztery zdania."
          />
        </p>
      </div>
    </div>
  ),
  faq: ({ b }) => (
    <>
      <Head label="Pytania i odpowiedzi" />
      <div className="sp-faq">
        {["q1", "q2", "q3"].map((k, i) => {
          const [q, a] = pair(b.copy[k], "?")
          return (
            <div key={k}>
              <div className="sp-stack" style={{ gap: 6 }}>
                <h3 className="sp-h3">
                  <T v={q} ghost={`Pytanie ${i + 1}?`} />
                </h3>
                {i === 0 && (
                  <p className="sp-p">
                    <T v={a} ghost="Krótka, konkretna odpowiedź." />
                  </p>
                )}
              </div>
              <span className="sp-plus" aria-hidden />
            </div>
          )
        })}
      </div>
    </>
  ),
  cta: ({ p, b }) => {
    const fields = (b.copy.fields ?? "")
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const none = /bez formularza/i.test(b.copy.fields ?? "")
    return (
      <div
        className="sp-card sp-grid sp-g2"
        style={{ alignItems: "center", padding: "var(--card-pad)" }}
      >
        <h2 className="sp-h2">
          <T v={b.copy.title} ghost="Zachęta do głównej akcji" />
        </h2>
        <div className="sp-stack" style={{ gap: 14 }}>
          {!none &&
            (fields.length ? fields : ["Pole formularza"])
              .slice(0, 3)
              .map((f, i) => (
                <label key={i} className="sp-field">
                  <span className={fields.length ? undefined : "sp-ghost"}>
                    {f[0].toUpperCase() + f.slice(1)}
                  </span>
                  <span className="sp-input" />
                </label>
              ))}
          <span className="sp-btn" style={{ alignSelf: "flex-start" }}>
            <T v={p.cta} ghost="Główna akcja" />
          </span>
        </div>
      </div>
    )
  },
  contact: ({ p, b }) => (
    <div className="sp-grid sp-g2">
      <div className="sp-stack" style={{ gap: 18 }}>
        <span className="sp-label">Kontakt</span>
        <h2 className="sp-h2">
          <T v={b.copy.mail} ghost="adres e-mail" />
        </h2>
        <p className="sp-lead">
          <T v={b.copy.phone} ghost="telefon" />
        </p>
        <p className="sp-p">
          <T v={b.copy.addr} ghost="adres i godziny otwarcia" />
        </p>
      </div>
      <div className="sp-card sp-stack" style={{ gap: 14 }}>
        <label className="sp-field">
          E-mail
          <span className="sp-input" />
        </label>
        <label className="sp-field">
          Wiadomość
          <span className="sp-input" style={{ height: 96 }} />
        </label>
        <span className="sp-btn" style={{ alignSelf: "flex-start" }}>
          <T
            v={p.ctaType === "form" ? p.cta : "Wyślij wiadomość"}
            ghost="Wyślij wiadomość"
          />
        </span>
      </div>
    </div>
  ),
}

const TONED: BlockId[] = ["steps", "testimonials", "about"]

function Site({ p, replay }: { p: Project; replay: number }) {
  const act = activeBlocks(p)
  const hero = act.find((b) => b.id === "hero")
  const footer = act.find((b) => b.id === "footer")
  const name = p.name.trim()
  const letter = (name || "A")[0].toUpperCase()
  const links = [
    ...act
      .filter(
        (b) => !["hero", "trust", "footer", "cta", "problem"].includes(b.id)
      )
      .map((b) => blockById[b.id].name),
    ...p.pages.map((x) => x.name).filter(Boolean),
  ].slice(0, 4)
  const showMedia =
    p.hero !== "left" && !(p.hero === "center" && p.imagery === "type")

  return (
    <>
      <header className="sp-nav">
        <div className="sp-wrap sp-nav-in">
          <span className="sp-brand">
            <T v={name} ghost="Nazwa" />
          </span>
          <nav className="sp-links" aria-hidden>
            {links.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </nav>
          <span className="sp-btn sp-btn-sm">
            <T v={p.cta} ghost="Główna akcja" />
          </span>
        </div>
      </header>

      {hero && (
        <section className="sp-hero" key={replay}>
          <div className="sp-wrap sp-hero-grid">
            <div className="sp-hero-text">
              <span
                className="sp-label sp-in"
                style={{ "--i": 0 } as CSSProperties}
              >
                <T
                  v={p.audience.length < 60 ? p.audience : ""}
                  ghost="Dla kogo"
                />
              </span>
              <h1 className="sp-h1 sp-in" style={{ "--i": 1 } as CSSProperties}>
                <T
                  v={hero.copy.h1}
                  ghost="Nagłówek: obietnica w kilku słowach"
                />
              </h1>
              <p
                className="sp-lead sp-in"
                style={{ "--i": 2 } as CSSProperties}
              >
                <T
                  v={hero.copy.lead || p.oneLiner}
                  ghost="Podtytuł: dla kogo to jest i jak działa. Jedno lub dwa zdania."
                />
              </p>
              <div
                className="sp-hero-cta sp-in"
                style={{ "--i": 3 } as CSSProperties}
              >
                <span className="sp-btn">
                  <T v={p.cta} ghost="Główna akcja" />
                </span>
                <span className="sp-sm">
                  <T v={hero.copy.note || p.proof} ghost="Dowód lub dopisek" />
                </span>
              </div>
            </div>
            {showMedia && (
              <div className="sp-in" style={{ "--i": 4 } as CSSProperties}>
                <Media
                  kind={p.imagery}
                  label="produkt w użyciu"
                  letter={letter}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {act.map((b) => {
        const render = sections[b.id]
        if (!render) return null
        return (
          <section
            key={b.id}
            data-id={b.id}
            className={`sp-sec${TONED.includes(b.id) && p.depth !== "outline" ? "sp-tone" : ""}`}
          >
            <div className="sp-wrap">{render({ p, b, letter })}</div>
          </section>
        )
      })}

      {footer && (
        <footer className="sp-foot">
          <div className="sp-wrap sp-foot-in">
            <span className="sp-strong">
              <T v={footer.copy.name || name} ghost="Nazwa firmy" />
            </span>
            <span>
              <T v={footer.copy.contact} ghost="kontakt" />
            </span>
            <span>Polityka prywatności</span>
          </div>
        </footer>
      )}
    </>
  )
}

function App({ p }: { p: Project }) {
  const act = activeBlocks(p)
  const has = (id: BlockId) => act.some((b) => b.id === id)
  const copy = (id: BlockId, k: string) =>
    act.find((b) => b.id === id)?.copy[k] ?? ""
  const items = act
    .filter((b) => !["app-auth", "app-states"].includes(b.id))
    .map((b) => blockById[b.id].name)
  const metrics = copy("app-dashboard", "metrics")
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean)
  const cols = copy("app-list", "items")
    .split(/[:,;]/)
    .map((s) => s.trim())
    .filter(Boolean)
  const fields = copy("app-form", "fields")
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean)
  return (
    <div className="sp-app">
      <aside className="sp-side">
        <span className="sp-brand" style={{ padding: "8px 12px 20px" }}>
          <T v={p.name} ghost="Nazwa" />
        </span>
        {items.map((it, i) => (
          <span
            key={it}
            className="sp-side-item"
            data-on={i === 0 ? "" : undefined}
          >
            {it}
          </span>
        ))}
      </aside>
      <main className="sp-main">
        <div className="sp-row">
          <h1 className="sp-h2">Pulpit</h1>
          <span className="sp-btn sp-btn-sm">
            <T v={p.cta} ghost="Główna akcja" />
          </span>
        </div>
        <div className="sp-grid sp-g3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="sp-card sp-stack">
              <span className="sp-label">
                <T v={metrics[i]} ghost={`Wskaźnik ${i + 1}`} />
              </span>
              <span className="sp-h2 sp-ghost">00</span>
            </div>
          ))}
        </div>
        {has("app-list") && (
          <div className="sp-card">
            <div className="sp-row" style={{ marginBottom: 8 }}>
              <h2 className="sp-h3">
                <T v={cols[0]} ghost="Lista" />
              </h2>
              <span className="sp-input" style={{ width: 220, height: 40 }}>
                Szukaj
              </span>
            </div>
            <div className="sp-table">
              <div className="sp-label">
                <span>
                  <T v={cols[1]} ghost="Kolumna 1" />
                </span>
                <span>
                  <T v={cols[2]} ghost="Kolumna 2" />
                </span>
                <span>
                  <T v={cols[3]} ghost="Status" />
                </span>
              </div>
              {[62, 48, 70, 54].map((w, i) => (
                <div key={i}>
                  <span className="sp-bar" style={{ width: `${w}%` }} />
                  <span className="sp-bar" style={{ width: `${w - 14}%` }} />
                  <span>
                    {i === 1 ? (
                      <span className="sp-badge">Nowe</span>
                    ) : (
                      <span
                        className="sp-bar"
                        style={{ width: 54, display: "block" }}
                      />
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="sp-grid sp-g2">
          {has("app-form") && (
            <div className="sp-card sp-stack" style={{ gap: 14 }}>
              <h2 className="sp-h3">Formularz</h2>
              {(fields.length ? fields : ["Pole 1", "Pole 2"])
                .slice(0, 3)
                .map((f, i) => (
                  <label key={i} className="sp-field">
                    <span className={fields.length ? undefined : "sp-ghost"}>
                      {f[0].toUpperCase() + f.slice(1)}
                    </span>
                    <span className="sp-input" />
                  </label>
                ))}
              <div className="sp-row" style={{ justifyContent: "flex-start" }}>
                <span className="sp-btn sp-btn-sm">Zapisz zmiany</span>
                <span className="sp-btn sp-btn-sm sp-btn-2">Anuluj</span>
              </div>
            </div>
          )}
          <div
            className="sp-card sp-stack"
            style={{ gap: 14, alignItems: "flex-start" }}
          >
            <span className="sp-label">Stan pusty</span>
            <h2 className="sp-h3">
              <T
                v={copy("app-states", "empty")}
                ghost="Co się tu pojawi i jak zacząć"
              />
            </h2>
            <span className="sp-link">Dodaj pierwszy rekord</span>
          </div>
        </div>
      </main>
      <nav className="sp-tabbar" aria-hidden>
        {items.slice(0, 4).map((it) => (
          <span key={it}>{it}</span>
        ))}
      </nav>
    </div>
  )
}

export function previewVars(p: Project, t: Tokens, mode?: Mode): CSSProperties {
  const c = modeColors(t, mode)
  const d = t.type["headline-display"]
  const brutal = p.direction === "brutal" && p.depth === "outline"
  const vars: Record<string, string | number> = {
    "--bg": c.neutral,
    "--s1": c.surface,
    "--s2": c.surfaceRaised,
    "--ln": c.outline,
    "--ln2": c.outlineStrong,
    "--tx": c.onSurface,
    "--mu": c.onSurfaceMuted,
    "--pr": c.primary,
    "--on-pr": c.onPrimary,
    "--lk": c.link,
    "--ac": t.palette.tertiary,
    "--on-ac": t.palette.onTertiary,
    "--fd": stackOf(t.fonts.display, t.fonts.displayKind),
    "--fb": stackOf(t.fonts.body, "sans"),
    "--fl": t.fonts.mono
      ? stackOf(t.fonts.mono, "mono")
      : stackOf(t.fonts.body, "sans"),
    "--wd": d.weight,
    "--t-display": `${d.size}px`,
    "--t-display-m": `${t.typeSm["headline-display"].size}px`,
    "--lh-display": d.lineHeight,
    "--tr-display": `${d.tracking}em`,
    "--t-h2": `${t.type["headline-lg"].size}px`,
    "--t-h2-m": `${t.typeSm["headline-lg"].size}px`,
    "--tr-h2": `${t.type["headline-lg"].tracking}em`,
    "--t-h3": `${t.type["headline-md"].size}px`,
    "--t-h3-m": `${t.typeSm["headline-md"].size}px`,
    "--tr-h3": `${t.type["headline-md"].tracking}em`,
    "--t-lead": `${t.type["body-lg"].size}px`,
    "--t-base": `${t.type["body-md"].size}px`,
    "--t-sm": `${t.type["body-sm"].size}px`,
    "--rm": `${t.rounded.md}px`,
    "--rl": `${t.rounded.lg}px`,
    "--rb": `${t.rounded.button}px`,
    "--rbadge": `${p.radius === "pill" ? 9999 : t.rounded.sm}px`,
    "--sec-d": `${t.spacing.section}px`,
    "--sec-m": `${t.spacing.sectionSm}px`,
    "--gut": `${t.spacing.gutter}px`,
    "--container": `${t.spacing.container}px`,
    "--card-pad": p.density === "compact" ? "32px" : "48px",
    "--shadow": t.shadow,
    "--card-shadow-bg":
      mode === "dark" || (!mode && t.palette.modes[0] === "dark")
        ? c.surface
        : c.neutral,
    "--rule": brutal ? "2px" : "1px",
    "--rule-c": brutal ? c.onSurface : c.outline,
    "--d-state": `${t.motion?.["state-change"].duration ?? 0}ms`,
    "--e-state": t.motion?.["state-change"].easing ?? "linear",
    "--d-enter": `${t.motion?.["surface-enter"].duration ?? 0}ms`,
    "--e-enter": t.motion?.["surface-enter"].easing ?? "linear",
    "--stagger": p.motion === "expressive" ? "80ms" : "60ms",
    "--rise": p.motion === "expressive" ? "28px" : "10px",
  }
  return vars as CSSProperties
}

export const SitePreview = memo(function SitePreview({
  p,
  t,
  vp,
  mode,
  replay = 0,
}: {
  p: Project
  t: Tokens
  vp: Viewport
  mode?: Mode
  replay?: number
}) {
  return (
    <div
      className="sp"
      lang="pl"
      data-vp={vp}
      data-hero={p.hero}
      data-depth={p.depth}
      data-motion={p.motion}
      data-brutal={
        p.direction === "brutal" && p.depth === "outline" ? "" : undefined
      }
      style={previewVars(p, t, mode)}
    >
      {p.kind === "aplikacja" ? <App p={p} /> : <Site p={p} replay={replay} />}
    </div>
  )
})
