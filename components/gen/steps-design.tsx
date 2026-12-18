"use client"

import { CheckIcon, PlusIcon, XIcon } from "lucide-react"
import { useId, useMemo, useState } from "react"
import { toast } from "sonner"
import {
  DensityGlyph,
  DepthGlyph,
  HeroGlyph,
  ImageryGlyph,
  RadiusGlyph,
} from "@/components/gen/glyphs"
import {
  Choice,
  Group,
  Pro,
  ProTag,
  Segmented,
  TextField,
  ToggleRow,
  inputClass,
} from "@/components/gen/kit"
import { Button } from "@/components/ui/button"
import {
  brandSwatches,
  directions,
  fontPairs,
  ratios,
  slopRules,
  type DirectionId,
  type Motion,
} from "@/lib/gen/catalog"
import {
  contrast,
  ensureContrast,
  fmtRatio,
  hexToOklch,
  maxChroma,
  normalizeHex,
  oklchToHex,
  type Oklch,
} from "@/lib/gen/color"
import {
  deriveTokens,
  modeColors,
  stackOf,
  type Mode,
  type Tokens,
} from "@/lib/gen/derive"
import { copyText } from "@/lib/gen/download"
import { oklchText } from "@/lib/gen/files/tokens"
import {
  SAMPLE,
  SAMPLE_BODY,
  specimen,
  useFamilies,
  useSpecimens,
} from "@/lib/gen/fonts"
import { defaultProject, withDirection, type Project } from "@/lib/gen/model"
import { useTokens } from "@/lib/gen/use-pack"
import { useGen } from "@/lib/store"
import { cn } from "@/lib/utils"

/* ——— 05 Kierunek ——— */

const thumbs = Object.fromEntries(
  directions.map((d) => {
    const p = withDirection(defaultProject(), d.id)
    return [d.id, { p, t: deriveTokens(p) }]
  })
) as Record<DirectionId, { p: Project; t: Tokens }>

function DirectionThumb({ id }: { id: DirectionId }) {
  const { p, t } = thumbs[id]
  const c = modeColors(t)
  const pair = fontPairs.find((f) => f.id === p.pair)!
  const r = t.rounded
  return (
    <div
      aria-hidden
      className="flex h-[132px] flex-col justify-between p-4"
      style={{ background: c.neutral, color: c.onSurface }}
    >
      <div className="flex items-center justify-between">
        <span
          className="h-1.5 w-8 rounded-full"
          style={{ background: c.onSurface, opacity: 0.8 }}
        />
        <span
          className="size-2.5"
          style={{
            background: t.palette.tertiary,
            borderRadius: p.radius === "sharp" ? 0 : 99,
          }}
        />
      </div>
      <div
        className={cn(
          "flex flex-col gap-2.5",
          p.hero === "center" && "items-center text-center"
        )}
      >
        <span
          className="block text-[25px] leading-none whitespace-nowrap"
          style={{
            fontFamily: `"${specimen(pair.display)}", ${pair.displayKind === "serif" ? "Georgia, serif" : "system-ui, sans-serif"}`,
            fontWeight: pair.heavy,
            letterSpacing: pair.displayKind === "serif" ? "-0.02em" : "-0.03em",
          }}
        >
          Zażółć gęślą
        </span>
        <span className="flex items-center gap-2">
          <span
            className="h-[18px] w-14"
            style={{
              background: c.primary,
              borderRadius: r.button,
              border:
                id === "brutal" ? `1.5px solid ${c.onSurface}` : undefined,
            }}
          />
          <span
            className="h-1.5 w-10 rounded-full"
            style={{ background: c.onSurfaceMuted, opacity: 0.6 }}
          />
        </span>
      </div>
    </div>
  )
}

export function StepKierunek() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const setDirection = useGen((s) => s.setDirection)
  useSpecimens()

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Kierunek wizualny"
        hint="Wybór ustawia kolory, kroje, kształty i ruch. Brief i treści zostają bez zmian."
      >
        <Choice
          label="Kierunek wizualny"
          value={p.direction}
          onChange={(id) => {
            const prev = p
            setDirection(id)
            toast(
              `Kierunek „${directions.find((d) => d.id === id)!.name}” ustawił kolory, kroje i formę`,
              {
                action: {
                  label: "Cofnij",
                  onClick: () => useGen.setState({ project: prev }),
                },
              }
            )
          }}
          options={directions.map((d) => ({
            value: d.id,
            title: d.name,
            desc: d.desc,
            meta: d.feels,
            visual: <DirectionThumb id={d.id} />,
          }))}
        />
      </Group>

      <Group
        n="02"
        title="Czego unikamy"
        hint="Domyślne wybory modeli, po których poznaje się wygenerowaną stronę. Każda włączona pozycja trafia do DESIGN.md jako zakaz."
      >
        <div className="border-y border-line">
          {slopRules.map((r) => (
            <ToggleRow
              key={r.id}
              checked={p.slop[r.id]}
              onChange={(v) => set("slop", { ...p.slop, [r.id]: v })}
              title={r.pl}
            />
          ))}
        </div>
        <div className="mt-6">
          <TextField
            label="Własne zakazy"
            value={p.slopExtra}
            onChange={(v) => set("slopExtra", v)}
            placeholder="np. żadnych zdjęć uśmiechniętych zespołów przy laptopie"
            hint="Jeden zakaz w wierszu."
            long
            maxLength={400}
          />
        </div>
      </Group>

      <Group
        n="03"
        title="Referencje"
        hint="Strony, które pokazują kierunek. Przy każdej napisz, co wziąć, inaczej agent skopiuje wszystko."
      >
        <div className="flex flex-col gap-6">
          {p.refs.map((r, i) => {
            const upd = (part: Partial<typeof r>) =>
              set(
                "refs",
                p.refs.map((x, j) => (j === i ? { ...x, ...part } : x))
              )
            return (
              <div
                key={i}
                className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 rounded-[14px] border border-line p-4"
              >
                <label>
                  <span className="sr-only">Adres referencji {i + 1}</span>
                  <input
                    value={r.url}
                    onChange={(e) => upd({ url: e.target.value })}
                    placeholder="https://… albo nazwa pliku"
                    className={cn(inputClass, "font-mono text-[14px]")}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    set(
                      "refs",
                      p.refs.filter((_, j) => j !== i)
                    )
                  }
                  aria-label={`Usuń referencję ${i + 1}`}
                  className="flex size-8 items-center justify-center self-center rounded-full text-muted-foreground hover:bg-surface hover:text-foreground"
                >
                  <XIcon className="size-4" />
                </button>
                <label className="col-span-2">
                  <span className="sr-only">Co wziąć z referencji {i + 1}</span>
                  <input
                    value={r.take}
                    onChange={(e) => upd({ take: e.target.value })}
                    placeholder="Weź: np. rytm typografii w nagłówkach"
                    className={cn(inputClass, "text-[15px]")}
                  />
                </label>
                <label className="col-span-2">
                  <span className="sr-only">
                    Czego nie brać z referencji {i + 1}
                  </span>
                  <input
                    value={r.avoid}
                    onChange={(e) => upd({ avoid: e.target.value })}
                    placeholder="Zostaw: np. kolory i animacje"
                    className={cn(inputClass, "text-[15px]")}
                  />
                </label>
              </div>
            )
          })}
          {p.refs.length < 4 && (
            <Button
              variant="outline"
              size="lg"
              className="self-start"
              onClick={() =>
                set("refs", [...p.refs, { url: "", take: "", avoid: "" }])
              }
            >
              <PlusIcon data-icon="inline-start" /> Dodaj referencję
            </Button>
          )}
        </div>
      </Group>
    </div>
  )
}

/* ——— 06 Kolor ——— */

function Track({
  label,
  min,
  max,
  step,
  value,
  onChange,
  gradient,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  onChange: (v: number) => void
  gradient: string
}) {
  const id = useId()
  return (
    <div className="grid grid-cols-[88px_1fr] items-center gap-3">
      <label htmlFor={id} className="text-[13px] text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range range-color w-full"
        style={{ "--track": gradient } as React.CSSProperties}
      />
    </div>
  )
}

const stops = (f: (t: number) => Oklch, n = 12) =>
  `linear-gradient(to right, ${Array.from({ length: n + 1 }, (_, i) => oklchToHex(f(i / n))).join(", ")})`

function ColorControl({
  label,
  value,
  onChange,
  swatches,
  extra,
}: {
  label: string
  value: string
  onChange: (hex: string) => void
  swatches?: string[]
  extra?: React.ReactNode
}) {
  const id = useId()
  const hex = normalizeHex(value) ?? "#000000"
  const [draft, setDraft] = useState<string | null>(null)
  const [lch, setLch] = useState(() => hexToOklch(hex))
  if (oklchToHex(lch) !== hex) setLch(hexToOklch(hex))
  const move = (part: Partial<Oklch>) => {
    const next = { ...lch, ...part }
    setLch(next)
    onChange(oklchToHex(next))
  }
  const top = Math.max(0.02, maxChroma(lch.l, lch.h))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <label
          className="relative block size-14 shrink-0 cursor-pointer overflow-hidden rounded-[14px] border border-line-strong focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
          style={{ background: hex }}
        >
          <span className="sr-only">{label}: wybierz z palety systemowej</span>
          <input
            type="color"
            value={hex.toLowerCase()}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="text-[13.5px] font-medium">
            {label}
          </label>
          <input
            id={id}
            value={draft ?? hex}
            spellCheck={false}
            maxLength={7}
            onChange={(e) => {
              setDraft(e.target.value)
              const n = normalizeHex(e.target.value)
              if (n) onChange(n)
            }}
            onBlur={() => setDraft(null)}
            aria-invalid={draft !== null && !normalizeHex(draft)}
            className={cn(inputClass, "py-1.5 font-mono text-[17px] uppercase")}
          />
        </div>
        <Pro>
          <span
            className="hidden shrink-0 self-end pb-2 font-mono text-[11.5px] text-muted-foreground sm:block"
            title="OKLCH: jasność, nasycenie, odcień"
          >
            {oklchText(hex)}
          </span>
        </Pro>
      </div>
      {swatches && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={`${label}: gotowe kolory`}
        >
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s)}
              aria-label={`Ustaw ${s}`}
              aria-pressed={s === hex}
              className="flex size-8 items-center justify-center rounded-full border border-line-strong transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              style={{ background: s }}
            >
              {s === hex && (
                <CheckIcon
                  className="size-3.5"
                  style={{
                    color: contrast("#FFFFFF", s) > 3 ? "#FFFFFF" : "#0B0B0A",
                  }}
                  strokeWidth={3}
                />
              )}
            </button>
          ))}
        </div>
      )}
      {extra}
      <div className="flex flex-col gap-3">
        <Track
          label="Odcień"
          min={0}
          max={360}
          step={1}
          value={Math.round(lch.h)}
          onChange={(h) => move({ h })}
          gradient={stops(
            (t) => ({ l: lch.l, c: Math.max(lch.c, 0.08), h: t * 360 }),
            18
          )}
        />
        <Track
          label="Nasycenie"
          min={0}
          max={Math.round(top * 1000)}
          step={1}
          value={Math.min(Math.round(lch.c * 1000), Math.round(top * 1000))}
          onChange={(c) => move({ c: c / 1000 })}
          gradient={stops((t) => ({ l: lch.l, c: t * top, h: lch.h }))}
        />
        <Track
          label="Jasność"
          min={12}
          max={97}
          step={1}
          value={Math.round(lch.l * 100)}
          onChange={(l) => move({ l: l / 100 })}
          gradient={stops((t) => ({ l: 0.12 + t * 0.85, c: lch.c, h: lch.h }))}
        />
      </div>
    </div>
  )
}

const roleNames: [
  key: keyof ReturnType<typeof modeColors>,
  pl: string,
  token: string,
][] = [
  ["neutral", "Tło", "neutral"],
  ["surface", "Powierzchnia", "surface"],
  ["surfaceRaised", "Podniesiona", "surface-raised"],
  ["outline", "Linia", "outline"],
  ["outlineStrong", "Obrys pola", "outline-strong"],
  ["onSurfaceMuted", "Pomocniczy", "on-surface-muted"],
  ["onSurface", "Tekst", "on-surface"],
  ["primary", "Marka", "primary"],
  ["link", "Link", "link"],
  ["error", "Błąd", "error"],
]

function Check({
  label,
  fg,
  bg,
  target,
}: {
  label: string
  fg: string
  bg: string
  target: number
}) {
  const r = contrast(fg, bg)
  const ok = r >= target
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0">
      <span
        className="flex h-8 w-12 shrink-0 items-center justify-center rounded-md border border-line text-[14px] font-semibold"
        style={{ background: bg, color: fg }}
        aria-hidden
      >
        Aa
      </span>
      <span className="min-w-0 flex-1 text-[14.5px]">{label}</span>
      <span className="font-mono text-[12.5px] text-muted-foreground tnum">
        {fmtRatio(r)}:1
      </span>
      <span
        className={cn(
          "w-[74px] rounded-full px-2 py-1 text-center font-mono text-[10.5px] tracking-wider uppercase",
          ok
            ? "bg-signal text-signal-foreground"
            : "border border-warn text-warn"
        )}
      >
        {ok
          ? r >= 7
            ? "AAA"
            : target === 3
              ? "OK 3:1"
              : "AA"
          : `min ${String(target).replace(".", ",")}`}
      </span>
    </li>
  )
}

function Palette({ t, mode }: { t: Tokens; mode: Mode }) {
  const c = t.palette[mode]!
  return (
    <div>
      <div className="grid grid-cols-4 gap-x-1.5 gap-y-3 sm:grid-cols-6">
        {[
          ...roleNames.map(([k, pl, token]) => [c[k], pl, token] as const),
          [t.palette.tertiary, "Akcent", "tertiary"] as const,
          [t.palette.onTertiary, "Na akcencie", "on-tertiary"] as const,
        ].map(([hex, pl, token]) => (
          <button
            key={token}
            type="button"
            onClick={() => copyText(hex, `Skopiowano ${hex}`)}
            title={`${pl} · ${token} · ${hex}`}
            className="group flex flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span
              className="block h-11 w-full rounded-lg border border-line"
              style={{ background: hex }}
            />
            <span className="mt-1.5 truncate text-[11.5px] leading-tight">
              {pl}
            </span>
            <span className="truncate font-mono text-[10px] text-muted-foreground group-hover:text-foreground">
              {hex}
            </span>
          </button>
        ))}
      </div>
      <ul className="mt-5 border-y border-line">
        <Check
          label="Tekst na tle strony"
          fg={c.onSurface}
          bg={c.neutral}
          target={t.target}
        />
        <Check
          label="Tekst pomocniczy na powierzchni"
          fg={c.onSurfaceMuted}
          bg={c.surface}
          target={t.target}
        />
        <Check
          label="Tekst na przycisku"
          fg={c.onPrimary}
          bg={c.primary}
          target={t.target}
        />
        <Check
          label="Tekst na akcencie"
          fg={t.palette.onTertiary}
          bg={t.palette.tertiary}
          target={t.target}
        />
        <Check
          label="Link na powierzchni"
          fg={c.link}
          bg={c.surface}
          target={t.target}
        />
        <Check
          label="Obrys pola na tle"
          fg={c.outlineStrong}
          bg={c.neutral}
          target={3}
        />
      </ul>
    </div>
  )
}

/** Nearest lightness at which white or dark text reaches the target on this fill. */
function fixFill(hex: string, target: number): string {
  const darker = ensureContrast(hex, "#FFFFFF", target)
  const lighter = ensureContrast(hex, "#0B0B0A", target)
  const l = hexToOklch(hex).l
  return Math.abs(hexToOklch(darker).l - l) <=
    Math.abs(hexToOklch(lighter).l - l)
    ? darker
    : lighter
}

export function StepKolor() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const t = useTokens()
  const brand = hexToOklch(normalizeHex(p.brand) ?? "#000000")
  const harmony = (shift: number) =>
    oklchToHex({ l: 0.66, c: 0.17, h: (brand.h + shift) % 360 })
  const main = modeColors(t)
  const failBrand = contrast(main.onPrimary, main.primary) < t.target
  const failAccent =
    contrast(t.palette.onTertiary, t.palette.tertiary) < t.target
  const tints = useMemo(
    () =>
      (["brand", "warm", "cool", "neutral"] as const).map((tint) => {
        const c = modeColors(deriveTokens({ ...p, tint }))
        return { tint, bg: c.neutral, s: c.surfaceRaised, line: c.outline }
      }),
    [p]
  )

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Kolor marki"
        hint="Wypełnia główny przycisk i wyróżnia jedną najważniejszą akcję na ekranie."
      >
        <ColorControl
          label="Kolor marki"
          value={p.brand}
          onChange={(v) => set("brand", v)}
          swatches={brandSwatches}
        />
        {failBrand && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-warn/40 px-4 py-3 text-[14px] text-warn">
            <span>
              Tekst na przycisku ma kontrast{" "}
              {fmtRatio(contrast(main.onPrimary, main.primary))}:1, potrzeba{" "}
              {String(t.target).replace(".", ",")}:1.
            </span>
            <Button
              variant="outline"
              onClick={() => set("brand", fixFill(main.primary, t.target))}
            >
              Dopasuj jasność
            </Button>
          </div>
        )}
      </Group>

      <Group
        n="02"
        title="Akcent"
        hint="Drugi kolor do wyróżnień: etykiety, liczby, stany. Nigdy tło dużych powierzchni."
      >
        <ColorControl
          label="Akcent"
          value={p.accent}
          onChange={(v) => set("accent", v)}
          extra={
            <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-muted-foreground">
              Dobierz do marki:
              {(
                [
                  ["Dopełniający", 180],
                  ["Triada", 120],
                  ["Sąsiedni", 40],
                ] as const
              ).map(([name, shift]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => set("accent", harmony(shift))}
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong py-1 pr-3 pl-1 text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <i
                    className="size-5 rounded-full"
                    style={{ background: harmony(shift) }}
                  />
                  {name}
                </button>
              ))}
            </div>
          }
        />
        {failAccent && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-warn/40 px-4 py-3 text-[14px] text-warn">
            <span>
              Tekst na akcencie ma kontrast{" "}
              {fmtRatio(contrast(t.palette.onTertiary, t.palette.tertiary))}:1.
            </span>
            <Button
              variant="outline"
              onClick={() =>
                set("accent", fixFill(t.palette.tertiary, t.target))
              }
            >
              Dopasuj jasność
            </Button>
          </div>
        )}
      </Group>

      <Group
        n="03"
        title="Tła i motyw"
        hint="Temperatura szarości i to, czy strona jest jasna, ciemna, czy ma oba motywy."
      >
        <div className="flex flex-col gap-6">
          <Choice
            label="Temperatura teł"
            value={p.tint}
            onChange={(v) => set("tint", v)}
            columns="grid-cols-2 sm:grid-cols-4"
            compact
            options={tints.map((x) => ({
              value: x.tint,
              title: {
                brand: "Od marki",
                warm: "Ciepłe",
                cool: "Chłodne",
                neutral: "Neutralne",
              }[x.tint],
              visual: (
                <div
                  className="flex h-12 items-end gap-1 p-2"
                  style={{ background: x.bg }}
                >
                  <span
                    className="h-full flex-1 rounded"
                    style={{ background: x.s }}
                  />
                  <span
                    className="h-2/3 flex-1 rounded"
                    style={{ background: x.line }}
                  />
                </div>
              ),
            }))}
          />
          <Segmented
            label="Motyw"
            value={p.scheme}
            onChange={(v) => set("scheme", v)}
            options={[
              { value: "light", label: "Jasny" },
              { value: "dark", label: "Ciemny" },
              { value: "both", label: "Oba motywy" },
            ]}
          />
        </div>
      </Group>

      <Group
        n="04"
        title="Paleta ról i kontrast"
        hint={`Wyliczona z dwóch kolorów powyżej. Każda para tekstu i tła jest sprawdzana względem WCAG 2.2 ${p.a11y}. Kliknięcie kopiuje wartość.`}
      >
        <div className="flex flex-col gap-8">
          {t.palette.modes.map((m) => (
            <div key={m}>
              {t.palette.modes.length > 1 && (
                <div className="mb-3 label-mono text-muted-foreground">
                  Motyw {m === "light" ? "jasny" : "ciemny"}
                </div>
              )}
              <Palette t={t} mode={m} />
            </div>
          ))}
        </div>
      </Group>
    </div>
  )
}

/* ——— 07 Typografia ——— */

export function StepTypografia() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const patch = useGen((s) => s.patch)
  const t = useTokens()
  useSpecimens()
  useFamilies([t.fonts.display, t.fonts.body, t.fonts.mono])
  const levels: [string, string, string][] = [
    ["headline-display", "Nagłówek strony", "Zażółć gęślą"],
    ["headline-lg", "Nagłówek sekcji", "Zażółć gęślą jaźń"],
    ["headline-md", "Tytuł karty", "Zażółć gęślą jaźń"],
    ["body-lg", "Podtytuł", "Pchnąć w tę łódź jeża lub ośm skrzyń fig."],
    ["body-md", "Tekst", "Pchnąć w tę łódź jeża lub ośm skrzyń fig."],
    ["label-sm", "Etykieta", "ETYKIETA · 12 MARCA 2026"],
  ]

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Para krojów"
        hint="Pierwszy krój prowadzi nagłówki, drugi tekst. Każda para ma polskie znaki we wszystkich użytych grubościach."
      >
        <div
          role="radiogroup"
          aria-label="Para krojów"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {fontPairs.map((f) => {
            const on = p.pair === f.id && !p.customDisplay && !p.customBody
            return (
              <label
                key={f.id}
                className={cn(
                  "relative cursor-pointer rounded-[14px] border bg-surface/60 px-4 py-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                  on
                    ? "border-ring bg-surface"
                    : "border-line hover:border-line-strong"
                )}
              >
                <input
                  type="radio"
                  name="pair"
                  className="sr-only"
                  checked={on}
                  onChange={() =>
                    patch({ pair: f.id, customDisplay: "", customBody: "" })
                  }
                />
                <span
                  className="block truncate leading-[1.15]"
                  style={{
                    fontSize: 27 * (f.fit ?? 1),
                    fontFamily: `"${specimen(f.display)}", ${f.displayKind === "serif" ? "Georgia, serif" : "system-ui, sans-serif"}`,
                    fontWeight: f.heavy,
                    letterSpacing:
                      f.displayKind === "serif" ? "-0.015em" : "-0.025em",
                  }}
                >
                  {SAMPLE}
                </span>
                <span
                  className="mt-1.5 block truncate text-[14px] text-muted-foreground"
                  style={{
                    fontFamily: `"${specimen(f.body)}", system-ui, sans-serif`,
                  }}
                >
                  {SAMPLE_BODY.slice(0, 42)}
                </span>
                <span className="mt-3.5 block font-mono text-[10.5px] leading-snug tracking-wide text-foreground uppercase">
                  {f.display === f.body
                    ? f.display
                    : `${f.display} + ${f.body}`}
                </span>
                <span className="mt-0.5 block text-[12.5px] text-muted-foreground">
                  {f.mood}
                </span>
              </label>
            )
          })}
        </div>
        <Pro>
          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <TextField
              label="Własny krój nagłówków"
              value={p.customDisplay}
              onChange={(v) => set("customDisplay", v)}
              placeholder="nazwa z Google Fonts"
              aside={<ProTag />}
              maxLength={40}
            />
            <TextField
              label="Własny krój tekstu"
              value={p.customBody}
              onChange={(v) => set("customBody", v)}
              placeholder="nazwa z Google Fonts"
              aside={<ProTag />}
              maxLength={40}
            />
          </div>
        </Pro>
      </Group>

      <Group
        n="02"
        title="Skala"
        hint="Iloraz między kolejnymi rozmiarami. Im większy, tym mocniejszy kontrast między nagłówkiem a tekstem."
      >
        <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">Iloraz</div>
            <Segmented
              label="Iloraz skali"
              value={p.ratio}
              onChange={(v) => set("ratio", v)}
              options={ratios.map((r) => ({
                value: r.v,
                label: `${r.name} ${r.desc}`,
              }))}
            />
          </div>
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">
              Tekst podstawowy
            </div>
            <Segmented
              label="Rozmiar tekstu"
              value={p.base}
              onChange={(v) => set("base", v)}
              options={[16, 17, 18].map((b) => ({
                value: b as 16 | 17 | 18,
                label: `${b} px`,
              }))}
            />
          </div>
        </div>
      </Group>

      <Group
        n="03"
        title="Drabinka typograficzna"
        hint="Rozmiary wyliczone ze skali, w wybranych krojach. Te wartości trafiają do tokenów."
      >
        <ul className="border-y border-line">
          {levels.map(([name, pl, sample]) => {
            const l = t.type[name as keyof typeof t.type]
            const mono = name === "label-sm" && t.fonts.mono
            const kind = name.startsWith("headline")
              ? t.fonts.displayKind
              : mono
                ? "mono"
                : "sans"
            return (
              <li
                key={name}
                className="grid grid-cols-[112px_1fr] items-baseline gap-4 overflow-hidden border-b border-line py-3.5 last:border-b-0"
              >
                <div>
                  <div className="text-[13px]">{pl}</div>
                  <div className="font-mono text-[11px] text-muted-foreground tnum">
                    {l.size} px · {l.weight}
                  </div>
                </div>
                <div
                  className="truncate"
                  style={{
                    fontFamily: stackOf(l.family, kind),
                    fontSize: Math.min(l.size, 60),
                    fontWeight: l.weight,
                    lineHeight: 1.1,
                    letterSpacing: `${l.tracking}em`,
                    textTransform:
                      name === "label-sm" ? "uppercase" : undefined,
                  }}
                >
                  {sample}
                </div>
              </li>
            )
          })}
        </ul>
      </Group>
    </div>
  )
}

/* ——— 08 Forma ——— */

function MotionDemo({ v }: { v: Motion }) {
  return (
    <div
      aria-hidden
      className="flex h-[76px] items-center gap-2 overflow-hidden bg-background/60 px-5"
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          data-v={v}
          className={cn(
            "block h-9 flex-1 rounded-md bg-foreground/20",
            i === 0 && "bg-signal",
            v !== "none" && "motion-demo"
          )}
          style={
            {
              "--delay": `${i * (v === "expressive" ? 80 : 60)}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}

export function StepForma() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const app = p.kind === "aplikacja"
  return (
    <div className="flex flex-col gap-10">
      {!app && (
        <Group
          n="01"
          title="Układ hero"
          hint="Pierwszy ekran: tylko tekst, tekst na środku albo tekst obok obrazu."
        >
          <Choice
            label="Układ hero"
            value={p.hero}
            onChange={(v) => set("hero", v)}
            columns="grid-cols-3"
            compact
            options={[
              {
                value: "left",
                title: "Typograficzny",
                visual: <HeroGlyph v="left" />,
              },
              {
                value: "center",
                title: "Wyśrodkowany",
                visual: <HeroGlyph v="center" />,
              },
              {
                value: "split",
                title: "Dzielony",
                visual: <HeroGlyph v="split" />,
              },
            ]}
          />
        </Group>
      )}

      <Group
        n={app ? "01" : "02"}
        title="Gęstość i szerokość"
        hint="Ile treści mieści się na ekranie i jak szeroko rozkłada się strona."
      >
        <div className="flex flex-col gap-6">
          <Choice
            label="Gęstość"
            value={p.density}
            onChange={(v) => set("density", v)}
            columns="grid-cols-3"
            compact
            options={[
              {
                value: "compact",
                title: "Zwarta",
                visual: <DensityGlyph v="compact" />,
              },
              {
                value: "standard",
                title: "Standard",
                visual: <DensityGlyph v="standard" />,
              },
              {
                value: "airy",
                title: "Przestronna",
                visual: <DensityGlyph v="airy" />,
              },
            ]}
          />
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">
              Maksymalna szerokość treści
            </div>
            <Segmented
              label="Maksymalna szerokość"
              value={p.maxWidth}
              onChange={(v) => set("maxWidth", v)}
              options={([1080, 1200, 1280, 1440] as const).map((w) => ({
                value: w,
                label: `${w} px`,
              }))}
            />
          </div>
        </div>
      </Group>

      <Group
        n={app ? "02" : "03"}
        title="Narożniki"
        hint="Jeden promień dla przycisków, pól i kart. Mieszanie ostrych i obłych kształtów rozbija spójność."
      >
        <Choice
          label="Narożniki"
          value={p.radius}
          onChange={(v) => set("radius", v)}
          columns="grid-cols-2 sm:grid-cols-4"
          compact
          options={[
            {
              value: "sharp",
              title: "Ostre",
              visual: <RadiusGlyph v="sharp" />,
            },
            {
              value: "soft",
              title: "Miękkie",
              visual: <RadiusGlyph v="soft" />,
            },
            {
              value: "round",
              title: "Zaokrąglone",
              visual: <RadiusGlyph v="round" />,
            },
            {
              value: "pill",
              title: "Pigułki",
              visual: <RadiusGlyph v="pill" />,
            },
          ]}
        />
      </Group>

      <Group
        n={app ? "03" : "04"}
        title="Głębia"
        hint="Skąd odbiorca wie, co leży wyżej: z odstępów, linii, odcieni albo cienia."
      >
        <Choice
          label="Głębia"
          value={p.depth}
          onChange={(v) => set("depth", v)}
          columns="grid-cols-2 sm:grid-cols-4"
          compact
          options={[
            { value: "flat", title: "Płasko", visual: <DepthGlyph v="flat" /> },
            {
              value: "outline",
              title: "Linie",
              visual: <DepthGlyph v="outline" />,
            },
            {
              value: "tonal",
              title: "Odcienie",
              visual: <DepthGlyph v="tonal" />,
            },
            {
              value: "shadow",
              title: "Cień",
              visual: <DepthGlyph v="shadow" />,
            },
          ]}
        />
      </Group>

      <Group
        n={app ? "04" : "05"}
        title="Ruch"
        hint="Animacja ma informować o zmianie stanu. Przewijanie zawsze zostaje natywne."
      >
        <Choice
          label="Ruch"
          value={p.motion}
          onChange={(v) => {
            set("motion", v)
          }}
          columns="grid-cols-3"
          compact
          options={[
            {
              value: "none",
              title: "Brak",
              desc: "Zmiany natychmiast",
              visual: <MotionDemo v="none" />,
            },
            {
              value: "subtle",
              title: "Subtelny",
              desc: "120 i 240 ms",
              visual: <MotionDemo v="subtle" />,
            },
            {
              value: "expressive",
              title: "Ekspresyjny",
              desc: "160 i 480 ms",
              visual: <MotionDemo v="expressive" />,
            },
          ]}
        />
      </Group>

      <Group
        n={app ? "05" : "06"}
        title="Obrazy"
        hint="Jeden rodzaj obrazów w całym projekcie."
      >
        <Choice
          label="Obrazy"
          value={p.imagery}
          onChange={(v) => set("imagery", v)}
          columns="grid-cols-2 sm:grid-cols-4"
          compact
          options={[
            {
              value: "photo",
              title: "Zdjęcia",
              visual: <ImageryGlyph v="photo" />,
            },
            {
              value: "illustration",
              title: "Ilustracje",
              visual: <ImageryGlyph v="illustration" />,
            },
            {
              value: "type",
              title: "Typografia",
              visual: <ImageryGlyph v="type" />,
            },
            {
              value: "product",
              title: "Zrzuty produktu",
              visual: <ImageryGlyph v="product" />,
            },
          ]}
        />
      </Group>
    </div>
  )
}
