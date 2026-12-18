"use client"

import {
  ChevronDownIcon,
  GripVerticalIcon,
  LockIcon,
  PlusIcon,
  SparklesIcon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import { Reorder, useDragControls } from "motion/react"
import { useRef, useState } from "react"
import { toast } from "sonner"
import { BlockGlyph, KindGlyph } from "@/components/gen/glyphs"
import {
  Chips,
  Choice,
  Group,
  Note,
  Pro,
  ProTag,
  Scale,
  Segmented,
  TextField,
  inputClass,
} from "@/components/gen/kit"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  blockById,
  ctaTypes,
  kinds,
  scopeSuggestions,
  tones,
  type BlockId,
} from "@/lib/gen/catalog"
import { loadExample } from "@/lib/gen/actions"
import { parseProjectJson } from "@/lib/gen/share"
import { useGen, useProject } from "@/lib/store"
import { cn } from "@/lib/utils"

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/* ——— 01 Projekt ——— */

export function StepProjekt() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const setKind = useGen((s) => s.setKind)
  const load = useGen((s) => s.load)
  const file = useRef<HTMLInputElement>(null)

  const restore = (prev: typeof p) => () => useGen.setState({ project: prev })

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Typ projektu"
        hint="Od typu zależy startowa lista sekcji. Zmiana typu zachowuje to, co już wpisano."
      >
        <Choice
          label="Typ projektu"
          value={p.kind}
          onChange={setKind}
          columns="sm:grid-cols-2 2xl:grid-cols-3"
          options={kinds.map((k) => ({
            value: k.id,
            title: k.name,
            desc: k.desc,
            visual: (
              <div className="mx-auto w-[58%] py-3.5">
                <KindGlyph kind={k.id} />
              </div>
            ),
          }))}
        />
      </Group>

      <Group n="02" title="Nazwa">
        <TextField
          label="Nazwa projektu lub marki"
          value={p.name}
          onChange={(v) => set("name", v)}
          placeholder="np. Palarnia Wtorek"
          big
          maxLength={60}
        />
      </Group>

      <Group
        n="03"
        title="Forma zwracania się"
        hint="Jedna forma w całym projekcie: w nagłówkach, przyciskach i komunikatach błędów."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Segmented
            label="Forma zwracania się"
            value={p.form}
            onChange={(v) => set("form", v)}
            options={[
              { value: "ty", label: "Ty" },
              { value: "panstwo", label: "Państwo" },
            ]}
          />
          <p className="text-[15px] text-muted-foreground">
            {p.form === "ty"
              ? "„Sprawdź adres e-mail.”"
              : "„Proszę sprawdzić adres e-mail.”"}
          </p>
        </div>
      </Group>

      <Group
        n="04"
        title="Widok kreatora"
        hint={
          p.mode === "klient"
            ? "Widok klienta pokazuje decyzje. Tokeny i ustawienia techniczne dobiera generator."
            : "Widok Pro dodaje wartości OKLCH, własne kroje, wymagania i import projektu. Dane są te same."
        }
      >
        <Segmented
          label="Widok kreatora"
          value={p.mode}
          onChange={(v) => set("mode", v)}
          options={[
            { value: "klient", label: "Klient" },
            { value: "pro", label: "Pro" },
          ]}
        />
      </Group>

      <Group
        n="05"
        title="Na skróty"
        hint="Przykład wypełnia cały kreator fikcyjnym projektem, żeby od razu zobaczyć gotowy pakiet."
      >
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" size="lg" onClick={loadExample}>
            <SparklesIcon data-icon="inline-start" /> Wypełnij przykładem
          </Button>
          <Pro>
            <Button
              variant="outline"
              size="lg"
              onClick={() => file.current?.click()}
            >
              <UploadIcon data-icon="inline-start" /> Wczytaj projekt.json
            </Button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ""
                if (!f) return
                const next = parseProjectJson(await f.text())
                if (!next)
                  return void toast.error(
                    "To nie jest plik projektu z tego generatora."
                  )
                const prev = p
                load(next)
                toast(`Wczytano projekt: ${next.name || "bez nazwy"}`, {
                  action: { label: "Cofnij", onClick: restore(prev) },
                })
              }}
            />
          </Pro>
        </div>
      </Group>
    </div>
  )
}

/* ——— 02 Cel ——— */

export function StepCel() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  return (
    <div className="flex flex-col gap-10">
      <Group n="01" title="W jednym zdaniu">
        <TextField
          label="Co to jest i dla kogo"
          value={p.oneLiner}
          onChange={(v) => set("oneLiner", v)}
          placeholder="np. Subskrypcja świeżo palonej kawy dla osób, które piją ją codziennie w domu."
          hint="Jeśli nie mieści się w jednym zdaniu, projekt ma więcej niż jeden cel."
          long
          big
          maxLength={220}
        />
      </Group>

      <Group
        n="02"
        title="Odbiorca"
        hint="Konkretna grupa w konkretnej sytuacji. „Wszyscy” nie jest odbiorcą."
      >
        <div className="flex flex-col gap-7">
          <TextField
            label="Kto"
            value={p.audience}
            onChange={(v) => set("audience", v)}
            placeholder="np. Osoby 25–45 lat z dużych miast"
            maxLength={160}
          />
          <TextField
            label="W jakiej chwili trafia na stronę"
            value={p.moment}
            onChange={(v) => set("moment", v)}
            placeholder="np. Wieczorem na telefonie, po kliknięciu reklamy"
            maxLength={160}
          />
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">
              Na jakim urządzeniu
            </div>
            <Segmented
              label="Urządzenie"
              value={p.device}
              onChange={(v) => set("device", v)}
              options={[
                { value: "telefon", label: "Głównie telefon" },
                { value: "komputer", label: "Głównie komputer" },
                { value: "oba", label: "Po równo" },
              ]}
            />
          </div>
        </div>
      </Group>

      <Group
        n="03"
        title="Główna akcja"
        hint="Jedna rzecz, którą odbiorca ma zrobić. Każda sekcja do niej prowadzi."
      >
        <div className="flex flex-col gap-7">
          <TextField
            label="Tekst przycisku"
            value={p.cta}
            onChange={(v) => set("cta", v)}
            placeholder="np. Zamów pierwszą paczkę"
            hint="Czasownik i efekt. „Wyślij” albo „OK” nic nie obiecują."
            maxLength={40}
          />
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">
              Co się dzieje po kliknięciu
            </div>
            <Chips
              label="Rodzaj akcji"
              values={[p.ctaType]}
              onChange={(v) => v.length && set("ctaType", v[v.length - 1])}
              options={ctaTypes.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
        </div>
      </Group>

      <Group
        n="04"
        title="Problem, cel i dowód"
        hint="Te trzy pola zamieniają „ładną stronę” w stronę, którą da się ocenić."
      >
        <div className="flex flex-col gap-7">
          <TextField
            label="Jaki problem odbiorcy rozwiązuje"
            value={p.problem}
            onChange={(v) => set("problem", v)}
            placeholder="np. Kawa z marketu trafia do kubka kilka miesięcy po paleniu."
            long
            maxLength={320}
          />
          <TextField
            label="Mierzalny cel"
            value={p.goal}
            onChange={(v) => set("goal", v)}
            placeholder="np. 150 aktywnych subskrypcji w 90 dni"
            maxLength={160}
          />
          <TextField
            label="Dowód, który wspiera obietnicę"
            value={p.proof}
            onChange={(v) => set("proof", v)}
            placeholder="np. 4,9 na 5 w 300 opiniach · 1200 klientów"
            hint="Tylko prawdziwe liczby i opinie. Kilka pozycji rozdziel kropką środkową (·)."
            maxLength={200}
          />
        </div>
      </Group>
    </div>
  )
}

/* ——— 03 Struktura ——— */

function BlockRow({ id }: { id: BlockId }) {
  const b = useProject((p) => p.blocks.find((x) => x.id === id)!)
  const toggle = useGen((s) => s.toggleBlock)
  const setPurpose = useGen((s) => s.setPurpose)
  const controls = useDragControls()
  const def = blockById[id]
  const fixed = id === "footer" || id === "hero"
  const inner = (
    <div className={cn("flex items-start gap-3 py-3.5", !b.on && "opacity-55")}>
      {fixed ? (
        <span
          className="mt-1.5 flex w-5 justify-center text-muted-foreground"
          title="Stałe miejsce"
        >
          <LockIcon className="size-3.5" />
        </span>
      ) : (
        <button
          type="button"
          onPointerDown={(e) => controls.start(e)}
          className="mt-1 flex h-6 w-5 cursor-grab touch-none items-center justify-center rounded text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label={`Przeciągnij, aby zmienić miejsce: ${def.name}`}
          tabIndex={-1}
        >
          <GripVerticalIcon className="size-4" />
        </button>
      )}
      <BlockGlyph
        id={id}
        className="mt-0.5 w-12 shrink-0 rounded-md border border-line bg-background/50"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[16.5px] leading-tight font-medium tracking-[-0.01em]">
            {def.name}
          </span>
          {def.always ? (
            <span className="label-mono text-[10px] text-muted-foreground">
              Zawsze
            </span>
          ) : (
            <Switch
              checked={b.on}
              onCheckedChange={(v) => toggle(id, v)}
              aria-label={`${def.name}: w projekcie`}
              className="data-checked:bg-signal dark:data-checked:bg-signal"
            />
          )}
        </div>
        {b.on ? (
          <label className="mt-1 block">
            <span className="sr-only">Cel: {def.name}</span>
            <textarea
              rows={1}
              value={b.purpose}
              placeholder={def.purpose}
              onChange={(e) => setPurpose(id, e.target.value)}
              className="field-sizing-content w-full resize-none bg-transparent text-[14px] leading-snug text-muted-foreground outline-none placeholder:text-muted-foreground focus-visible:text-foreground"
            />
          </label>
        ) : (
          <p className="mt-1 text-[14px] leading-snug text-muted-foreground">
            {def.hint}
          </p>
        )}
      </div>
    </div>
  )
  if (fixed)
    return <div className="border-b border-line last:border-b-0">{inner}</div>
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      className="relative border-b border-line bg-background"
      whileDrag={{
        scale: 1.01,
        zIndex: 2,
        boxShadow: "0 12px 30px -10px rgb(0 0 0 / 0.45)",
      }}
    >
      {inner}
      <MoveButtons id={id} />
    </Reorder.Item>
  )
}

function MoveButtons({ id }: { id: BlockId }) {
  const order = useGen((s) => s.orderBlocks)
  const blocks = useProject((p) => p.blocks)
  const ids = blocks.map((b) => b.id)
  const movable: BlockId[] = ids.filter((x) => x !== "footer" && x !== "hero")
  const i = movable.indexOf(id)
  const move = (d: number) => {
    const next = [...movable]
    next.splice(i + d, 0, next.splice(i, 1)[0])
    order([...(ids.includes("hero") ? (["hero"] as BlockId[]) : []), ...next])
  }
  return (
    <span className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:top-2 focus-within:right-14 focus-within:flex focus-within:gap-1">
      <button
        type="button"
        disabled={i <= 0}
        onClick={() => move(-1)}
        className="rounded border border-line-strong bg-background px-2 py-0.5 text-xs"
      >
        Wyżej: {blockById[id].name}
      </button>
      <button
        type="button"
        disabled={i >= movable.length - 1}
        onClick={() => move(1)}
        className="rounded border border-line-strong bg-background px-2 py-0.5 text-xs"
      >
        Niżej: {blockById[id].name}
      </button>
    </span>
  )
}

export function StepStruktura() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const order = useGen((s) => s.orderBlocks)
  const [custom, setCustom] = useState("")
  const app = p.kind === "aplikacja"
  const ids = p.blocks.map((b) => b.id)
  const head = ids.filter((id) => id === "hero")
  const movable = ids.filter((id) => id !== "footer" && id !== "hero")
  const tail = ids.filter((id) => id === "footer")
  const on = p.blocks.filter((b) => b.on).length
  const extra = p.outOfScope.filter((s) => !scopeSuggestions.includes(s))

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title={app ? "Ekrany" : "Sekcje strony głównej"}
        hint={`Przeciągnij, aby zmienić kolejność. Pod nazwą wpisz własny cel ${app ? "ekranu" : "sekcji"}, jeśli domyślny nie pasuje.`}
        aside={
          <span className="font-mono text-xs text-muted-foreground tnum">
            {on} w projekcie
          </span>
        }
      >
        <div className="border-y border-line">
          {head.map((id) => (
            <BlockRow key={id} id={id} />
          ))}
          <Reorder.Group
            axis="y"
            values={movable}
            onReorder={(next: BlockId[]) => order([...head, ...next])}
          >
            {movable.map((id) => (
              <BlockRow key={id} id={id} />
            ))}
          </Reorder.Group>
          {tail.map((id) => (
            <BlockRow key={id} id={id} />
          ))}
        </div>
      </Group>

      {!app && (
        <Group
          n="02"
          title="Podstrony"
          hint="Każda podstrona dostaje cel. Układ sekcji agent zaproponuje i pokaże do akceptacji."
        >
          <div className="flex flex-col gap-4">
            {p.pages.map((pg, i) => (
              <div
                key={i}
                className="grid grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)_auto] items-end gap-4"
              >
                <label>
                  <span className="sr-only">Nazwa podstrony {i + 1}</span>
                  <input
                    value={pg.name}
                    placeholder="Nazwa"
                    onChange={(e) =>
                      set(
                        "pages",
                        p.pages.map((x, j) =>
                          j === i ? { ...x, name: e.target.value } : x
                        )
                      )
                    }
                    className={cn(inputClass, "font-medium")}
                  />
                </label>
                <label>
                  <span className="sr-only">Cel podstrony {i + 1}</span>
                  <input
                    value={pg.purpose}
                    placeholder="Cel podstrony"
                    onChange={(e) =>
                      set(
                        "pages",
                        p.pages.map((x, j) =>
                          j === i ? { ...x, purpose: e.target.value } : x
                        )
                      )
                    }
                    className={cn(
                      inputClass,
                      "text-[15px] text-muted-foreground focus-visible:text-foreground"
                    )}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    set(
                      "pages",
                      p.pages.filter((_, j) => j !== i)
                    )
                  }
                  aria-label={`Usuń podstronę ${pg.name || i + 1}`}
                  className="mb-1.5 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-surface hover:text-foreground"
                >
                  <XIcon className="size-4" />
                </button>
              </div>
            ))}
            {p.pages.length < 8 && (
              <Button
                variant="outline"
                size="lg"
                className="self-start"
                onClick={() =>
                  set("pages", [...p.pages, { name: "", purpose: "" }])
                }
              >
                <PlusIcon data-icon="inline-start" /> Dodaj podstronę
              </Button>
            )}
          </div>
        </Group>
      )}

      <Group
        n={app ? "02" : "03"}
        title="Poza zakresem"
        hint="Lista rzeczy, których w tej wersji nie robimy. Agent nie doda ich nawet w uproszczonej formie."
      >
        <Chips
          label="Poza zakresem"
          values={p.outOfScope}
          onChange={(v) => set("outOfScope", v)}
          options={[...scopeSuggestions, ...extra].map((s) => ({
            value: s,
            label: s,
          }))}
        />
        <form
          className="mt-4 flex max-w-md items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            const v = custom.trim()
            if (v && !p.outOfScope.includes(v))
              set("outOfScope", [...p.outOfScope, v])
            setCustom("")
          }}
        >
          <label className="flex-1">
            <span className="sr-only">Własna pozycja poza zakresem</span>
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Własna pozycja"
              maxLength={60}
              className={cn(inputClass, "text-[15px]")}
            />
          </label>
          <Button type="submit" variant="outline" disabled={!custom.trim()}>
            Dodaj
          </Button>
        </form>
      </Group>
    </div>
  )
}

/* ——— 04 Treść ——— */

function CopyBlock({
  id,
  open,
  onToggle,
}: {
  id: BlockId
  open: boolean
  onToggle: () => void
}) {
  const b = useProject((p) => p.blocks.find((x) => x.id === id)!)
  const cta = useProject((p) => p.cta)
  const setCopy = useGen((s) => s.setCopy)
  const def = blockById[id]
  const filled = def.fields.filter((f) => b.copy[f.key]?.trim()).length
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <BlockGlyph
          id={id}
          className="w-10 shrink-0 rounded-md border border-line bg-background/50"
        />
        <span className="min-w-0 flex-1 text-[16.5px] font-medium tracking-[-0.01em]">
          {def.name}
        </span>
        <span
          className={cn(
            "font-mono text-xs tnum",
            filled === def.fields.length
              ? "text-signal-text"
              : "text-muted-foreground"
          )}
        >
          {filled}/{def.fields.length}
        </span>
        <ChevronDownIcon
          className={cn(
            "size-4 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-6 pt-2 pb-7 pl-[52px]">
          {def.fields.map((f) => {
            const v = b.copy[f.key] ?? ""
            const h1 = id === "hero" && f.key === "h1"
            const n = words(v)
            return (
              <TextField
                key={f.key}
                label={f.label}
                value={v}
                onChange={(x) => setCopy(id, f.key, x)}
                placeholder={f.ph}
                long={f.long}
                big={h1}
                invalid={h1 && n > 10}
                maxLength={f.long ? 400 : 180}
                aside={
                  h1 ? (
                    <span
                      className={cn(
                        "font-mono text-xs tnum",
                        n > 10
                          ? "text-warn"
                          : n
                            ? "text-signal-text"
                            : "text-muted-foreground"
                      )}
                    >
                      {n} / 10 słów
                    </span>
                  ) : undefined
                }
                hint={
                  h1 && n > 10
                    ? "Za długo. Obietnica mieści się w 10 słowach, resztę przenieś do podtytułu."
                    : undefined
                }
              />
            )
          })}
          {(id === "hero" || id === "cta") && (
            <p className="text-[13.5px] text-muted-foreground">
              Przycisk:{" "}
              <span className="text-foreground">
                {cta.trim() ? `„${cta.trim()}”` : "ustaw w kroku Cel"}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export function StepTresc() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  const act = p.blocks.filter((b) => b.on && blockById[b.id].fields.length)
  const [open, setOpen] = useState<BlockId | null>(act[0]?.id ?? null)
  const picked = tones.filter((t) => p.tones.includes(t.id))

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Ton"
        hint="Najwyżej trzy przymiotniki. Każdy coś wyklucza, i to wykluczenie trafia do instrukcji."
        aside={
          <span className="font-mono text-xs text-muted-foreground tnum">
            {p.tones.length} / 3
          </span>
        }
      >
        <Chips
          label="Ton"
          values={p.tones}
          onChange={(v) => set("tones", v)}
          max={3}
          options={tones.map((t) => ({ value: t.id, label: t.pl }))}
        />
        {picked.length > 0 && (
          <ul className="mt-5 flex flex-col gap-1.5 text-[14px] text-muted-foreground">
            {picked.map((t) => (
              <li key={t.id}>
                <span className="text-foreground">{t.pl}</span> wyklucza:{" "}
                {toneOut[t.id]}
              </li>
            ))}
          </ul>
        )}
      </Group>

      <Group n="02" title="Rejestr">
        <div className="grid gap-8 sm:grid-cols-2">
          <Scale
            label="Dystans"
            left="Swobodnie"
            right="Formalnie"
            value={p.formality}
            onChange={(v) => set("formality", v)}
          />
          <Scale
            label="Słownictwo"
            left="Prosto"
            right="Specjalistycznie"
            value={p.plain}
            onChange={(v) => set("plain", v)}
          />
        </div>
        {p.form === "panstwo" && p.formality === 0 && (
          <div className="mt-5">
            <Note tone="warn">
              Forma „Państwo” i swobodny ton rzadko brzmią naturalnie. Zmień
              jedno z nich.
            </Note>
          </div>
        )}
        <Pro>
          <div className="mt-7">
            <TextField
              label="Słowa, których nie używamy"
              value={p.bannedWords}
              onChange={(v) => set("bannedWords", v)}
              placeholder="np. innowacyjny, kompleksowy, lider rynku"
              hint="Oddziel przecinkami."
              aside={<ProTag />}
            />
          </div>
        </Pro>
      </Group>

      <Group
        n="03"
        title="Teksty"
        hint="Wpisz gotowe zdania albo zostaw puste. Puste pole trafia do CONTENT.md jako [DO UZUPEŁNIENIA] z opisem, czego brakuje."
      >
        <div className="border-t border-line">
          {act.map((b) => (
            <CopyBlock
              key={b.id}
              id={b.id}
              open={open === b.id}
              onToggle={() => setOpen(open === b.id ? null : b.id)}
            />
          ))}
        </div>
      </Group>
    </div>
  )
}

const toneOut: Record<string, string> = {
  rzeczowy: "przesadę, superlatywy i wykrzykniki",
  cieply: "korporacyjny dystans i żargon",
  pewny: "asekurację i puste wypełniacze",
  spokojny: "presję, odliczanie i wielkie litery",
  bezposredni: "długie wstępy i stronę bierną",
  ekspercki: "ogólniki i modne hasła",
  zartobliwy: "żarty w przyciskach, błędach i tekstach prawnych",
  elegancki: "slang, emoji i zatłoczone listy",
  oszczedny: "powtórzenia i ozdobne przymiotniki",
  energiczny: "długie akapity i płaskie, neutralne zdania",
  opiekunczy: "obwinianie w komunikatach błędów i straszenie",
  odwazny: "bezpieczne, wymienne frazy marketingowe",
}
