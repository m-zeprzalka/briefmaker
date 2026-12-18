"use client"

import {
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CopyIcon,
  DownloadIcon,
  FileJsonIcon,
  InfoIcon,
  LinkIcon,
  MessageSquareTextIcon,
  RotateCcwIcon,
} from "lucide-react"
import {
  Chips,
  Choice,
  Group,
  Note,
  Pro,
  ProTag,
  Segmented,
  TextField,
  ToggleRow,
} from "@/components/gen/kit"
import { Button } from "@/components/ui/button"
import {
  assetOptions,
  dodItems,
  hostings,
  stacks,
  tools,
} from "@/lib/gen/catalog"
import { copyText, saveBlob } from "@/lib/gen/download"
import {
  bytesOf,
  linesOf,
  linesText,
  packOpts,
  singleDocument,
  type FileGroup,
} from "@/lib/gen/files"
import { startMessage } from "@/lib/gen/files/agents"
import { countBy, type Finding } from "@/lib/gen/lint"
import { projectName, slug } from "@/lib/gen/model"
import { goToStep } from "@/lib/gen/nav"
import { encodeProject, projectJson } from "@/lib/gen/share"
import { stepById } from "@/lib/gen/steps"
import { usePreview } from "@/lib/gen/ui-store"
import { usePack } from "@/lib/gen/use-pack"
import { zip } from "@/lib/gen/zip"
import { useGen } from "@/lib/store"
import { cn } from "@/lib/utils"

/* ——— 09 Technologia ——— */

export function StepTechnologia() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Narzędzie"
        hint="Reguły są w jednym pliku AGENTS.md. Narzędzia, które szukają własnej nazwy, dostają jednolinijkowy adapter."
      >
        <Choice
          label="Narzędzie"
          value={p.tool}
          onChange={(v) => set("tool", v)}
          options={tools.map((t) => ({
            value: t.id,
            title: t.name,
            desc: t.desc,
            meta: `czyta: ${t.reads}`,
          }))}
        />
      </Group>

      <Group
        n="02"
        title="Technologia"
        hint="Nie musisz wybierać. Agent może zaproponować zestaw i poczekać na akceptację."
      >
        <Choice
          label="Technologia"
          value={p.stack}
          onChange={(v) => set("stack", v)}
          columns="grid-cols-1"
          options={stacks.map((s) => ({
            value: s.id,
            title: s.name,
            desc: s.desc,
          }))}
        />
        {p.kind === "aplikacja" && p.stack === "html" && (
          <div className="mt-5">
            <Note tone="warn">
              Aplikacja z ekranami i danymi w czystym HTML szybko staje się
              trudna w utrzymaniu. Rozważ Next.js lub Vite.
            </Note>
          </div>
        )}
      </Group>

      <Group
        n="03"
        title="Publikacja"
        hint="Agent pozna cel publikacji, ale niczego nie opublikuje bez wyraźnej prośby."
      >
        <div className="flex flex-col gap-6">
          <Chips
            label="Hosting"
            values={[p.hosting]}
            onChange={(v) => v.length && set("hosting", v[v.length - 1])}
            options={hostings.map((h) => ({ value: h, label: h }))}
          />
          <Pro>
            <div>
              <div className="mb-2.5 flex items-center gap-2 text-[13.5px] font-medium">
                Menedżer pakietów <ProTag />
              </div>
              <Segmented
                label="Menedżer pakietów"
                value={p.pkg}
                onChange={(v) => set("pkg", v)}
                options={(["npm", "pnpm", "bun"] as const).map((x) => ({
                  value: x,
                  label: x,
                }))}
              />
            </div>
          </Pro>
        </div>
      </Group>
    </div>
  )
}

/* ——— 10 Jakość ——— */

export function StepJakosc() {
  const p = useGen((s) => s.project)
  const set = useGen((s) => s.set)
  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Dostępność"
        hint="Poziom AA to standard: kontrast tekstu 4,5:1. AAA podnosi próg do 7:1 i zawęża wybór kolorów."
      >
        <Segmented
          label="Poziom WCAG"
          value={p.a11y}
          onChange={(v) => set("a11y", v)}
          options={[
            { value: "AA", label: "WCAG 2.2 AA" },
            { value: "AAA", label: "WCAG 2.2 AAA" },
          ]}
        />
      </Group>

      <Group
        n="02"
        title="Definicja „gotowe”"
        hint="Agent odhacza te punkty przed oddaniem każdej fazy i raportuje, co nie przeszło."
        aside={
          <span className="font-mono text-xs text-muted-foreground tnum">
            {dodItems.filter((d) => p.dod[d.id]).length + 1} punktów
          </span>
        }
      >
        <div className="border-y border-line">
          <ToggleRow
            checked
            locked
            onChange={() => {}}
            title="Projekt buduje się bez błędów"
            desc="Zawsze włączone"
          />
          {dodItems.map((d) => (
            <ToggleRow
              key={d.id}
              checked={p.dod[d.id]}
              onChange={(v) => set("dod", { ...p.dod, [d.id]: v })}
              title={d.pl}
            />
          ))}
        </div>
      </Group>

      <Group
        n="03"
        title="Ograniczenia"
        hint="Termin i materiały, na które agent ma czekać zamiast je wymyślać."
      >
        <div className="flex flex-col gap-7">
          <TextField
            label="Termin"
            value={p.deadline}
            onChange={(v) => set("deadline", v)}
            placeholder="np. Start kampanii 3 listopada"
            maxLength={120}
          />
          <div>
            <div className="mb-2.5 text-[13.5px] font-medium">
              Materiały od klienta
            </div>
            <Chips
              label="Materiały od klienta"
              values={p.assets}
              onChange={(v) => set("assets", v)}
              options={assetOptions.map((a) => ({ value: a, label: a }))}
            />
          </div>
        </div>
      </Group>

      <Group
        n="04"
        title="Pytania i wymagania"
        hint="Otwarte pytania agent zada na początku. Pytania o puste pola briefu generator dopisuje sam."
      >
        <div className="flex flex-col gap-7">
          <TextField
            label="Otwarte pytania"
            value={p.questions}
            onChange={(v) => set("questions", v)}
            placeholder="np. Czy płatność obsłuży zewnętrzna bramka?"
            hint="Jedno pytanie w wierszu."
            long
            maxLength={600}
          />
          <Pro>
            <TextField
              label="Dodatkowe wymagania"
              value={p.requirements}
              onChange={(v) => set("requirements", v)}
              placeholder="GDY użytkownik wróci na stronę, SYSTEM POWINIEN pamiętać zawartość koszyka."
              hint="Jedno wymaganie w wierszu, najlepiej w formie GDY…, SYSTEM POWINIEN…"
              long
              aside={<ProTag />}
              maxLength={1200}
            />
          </Pro>
        </div>
      </Group>
    </div>
  )
}

/* ——— 11 Pakiet ——— */

const groupNames: Record<FileGroup, string> = {
  start: "Start",
  brief: "Brief",
  design: "Wygląd",
  build: "Budowa",
}

function Findings({ items }: { items: Finding[] }) {
  if (!items.length)
    return (
      <div className="flex items-center gap-3 rounded-[14px] border border-line px-4 py-3.5 text-[15px]">
        <CircleCheckIcon className="size-5 text-signal-text" /> Bez uwag. Pakiet
        jest spójny.
      </div>
    )
  const order = { error: 0, warn: 1, info: 2 }
  return (
    <ul className="border-y border-line">
      {[...items]
        .sort((a, b) => order[a.level] - order[b.level])
        .map((f) => (
          <li
            key={f.id}
            className="flex items-start gap-3 border-b border-line py-3.5 last:border-b-0"
          >
            {f.level === "info" ? (
              <InfoIcon className="mt-0.5 size-[18px] shrink-0 text-muted-foreground" />
            ) : (
              <CircleAlertIcon
                className={cn(
                  "mt-0.5 size-[18px] shrink-0",
                  f.level === "error" ? "text-destructive" : "text-warn"
                )}
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[15px] leading-snug font-medium">
                {f.title}
              </div>
              <div className="mt-0.5 text-[13.5px] leading-snug text-muted-foreground">
                {f.detail}
              </div>
            </div>
            {f.step !== "pakiet" && (
              <button
                type="button"
                onClick={() => goToStep(f.step)}
                className="flex shrink-0 items-center gap-1 rounded-full border border-line-strong px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {stepById(f.step).name} <ArrowRightIcon className="size-3.5" />
              </button>
            )}
          </li>
        ))}
    </ul>
  )
}

export function StepPakiet() {
  const { project: p, files, findings } = usePack()
  const set = useGen((s) => s.set)
  const reset = useGen((s) => s.reset)
  const show = usePreview((s) => s.show)
  const path = usePreview((s) => s.path)
  const folder = slug(projectName(p))
  const total = files.reduce((n, f) => n + bytesOf(f.body), 0)
  const errors = countBy(findings, "error")
  const warns = countBy(findings, "warn")
  const tool = tools.find((t) => t.id === p.tool)!
  const chat = p.tool === "chat"

  const downloadZip = () => {
    const all = [
      ...files.map((f) => ({ path: `${folder}/${f.path}`, body: f.body })),
      { path: `${folder}/projekt.json`, body: projectJson(p) },
    ]
    saveBlob(
      `${folder}-pakiet-ai.zip`,
      new Blob([zip(all) as BlobPart], { type: "application/zip" })
    )
  }
  const copyDoc = () =>
    copyText(
      singleDocument(p, files),
      "Skopiowano dokument: pliki na górze, polecenie na końcu"
    )
  const copyLink = async () => {
    const code = await encodeProject(p)
    const url = `${location.origin}${location.pathname}#p=${code}`
    await copyText(url, "Skopiowano link do projektu")
  }

  const zipButton = (
    <Button
      variant="signal"
      size="xl"
      onClick={downloadZip}
      className="flex-1 sm:flex-none"
    >
      <DownloadIcon data-icon="inline-start" /> Pobierz pakiet (.zip)
    </Button>
  )
  const docButton = (
    <Button
      variant={chat ? "signal" : "outline"}
      size="xl"
      onClick={copyDoc}
      className="flex-1 sm:flex-none"
    >
      <MessageSquareTextIcon data-icon="inline-start" /> Kopiuj jeden dokument
      do czatu
    </Button>
  )

  return (
    <div className="flex flex-col gap-10">
      <Group
        n="01"
        title="Kontrola"
        hint="Sprawdzane na bieżąco: kontrast, długość instrukcji, spójność decyzji i poprawność DESIGN.md."
        aside={
          <span
            className={cn(
              "font-mono text-xs tnum",
              errors || warns ? "text-warn" : "text-signal-text"
            )}
          >
            {errors + warns ? `${errors + warns} do poprawy` : "OK"}
          </span>
        }
      >
        <Findings items={findings} />
      </Group>

      <Group
        n="02"
        title="Zakres pakietu"
        hint="Wersja minimalna wystarcza do prostej strony. Pełna rozdziela strukturę, treści i fazy pracy na osobne pliki."
      >
        <Choice
          label="Zakres pakietu"
          value={p.pack}
          onChange={(v) => set("pack", v)}
          options={[
            {
              value: "min",
              title: "Minimalny",
              desc: "AGENTS, BRIEF, DESIGN, PROMPT i adaptery",
              meta: "6 plików",
            },
            {
              value: "full",
              title: "Pełny",
              desc: "Dodatkowo SITEMAP, CONTENT, TASKS i tokeny",
              meta: "12–13 plików",
            },
          ]}
        />
      </Group>

      <Group
        n="03"
        title="Pliki"
        hint="Każda decyzja ma jedno miejsce. Kliknij plik, aby zobaczyć go w podglądzie."
        aside={
          <span className="font-mono text-xs text-muted-foreground tnum">
            {files.length} plików ·{" "}
            {(total / 1024).toFixed(1).replace(".", ",")} KiB
          </span>
        }
      >
        <div className="flex flex-col gap-6">
          {(Object.keys(groupNames) as FileGroup[]).map((g) => {
            const list = files.filter((f) => f.group === g)
            if (!list.length) return null
            return (
              <div key={g}>
                <div className="mb-1 label-mono text-muted-foreground">
                  {groupNames[g]}
                </div>
                <ul className="border-y border-line">
                  {list.map((f) => (
                    <li
                      key={f.path}
                      className="flex items-center gap-2 border-b border-line last:border-b-0"
                    >
                      <button
                        type="button"
                        onClick={() => show(f.path)}
                        aria-current={path === f.path || undefined}
                        className="group flex min-w-0 flex-1 items-baseline gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span
                          className={cn(
                            "shrink-0 font-mono text-[13.5px] transition-colors group-hover:text-signal-text",
                            path === f.path && "text-signal-text"
                          )}
                        >
                          {f.path}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground">
                          {f.about}
                        </span>
                        <span className="hidden shrink-0 font-mono text-[11px] text-muted-foreground tnum sm:block">
                          {linesText(linesOf(f.body))}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(f.body, `Skopiowano ${f.path}`)}
                        aria-label={`Kopiuj ${f.path}`}
                        title="Kopiuj"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <CopyIcon className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </Group>

      <Group
        n="04"
        title="Eksport"
        hint={
          chat
            ? "Narzędzie czatowe nie czyta folderów. Wklej jeden dokument: pliki są na górze, polecenie na końcu."
            : `Rozpakuj archiwum do pustego folderu i otwórz go w narzędziu: ${tool.name}.`
        }
      >
        <div className="flex flex-wrap gap-3">
          {chat ? docButton : zipButton}
          {chat ? zipButton : docButton}
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            size="lg"
            onClick={() =>
              copyText(
                startMessage(p, packOpts(p)),
                "Skopiowano wiadomość startową"
              )
            }
          >
            <CopyIcon data-icon="inline-start" /> Kopiuj wiadomość startową
          </Button>
          <Button variant="outline" size="lg" onClick={copyLink}>
            <LinkIcon data-icon="inline-start" /> Kopiuj link do projektu
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() =>
              saveBlob(
                `${folder}-projekt.json`,
                new Blob([projectJson(p)], { type: "application/json" })
              )
            }
          >
            <FileJsonIcon data-icon="inline-start" /> Pobierz projekt.json
          </Button>
        </div>
        <p className="mt-4 max-w-[60ch] text-[13.5px] leading-normal text-muted-foreground">
          Link zawiera cały projekt w adresie. Wyślij go klientowi lub
          współpracownikowi, aby dokończył swoją część. Nic nie jest wysyłane na
          serwer.
        </p>
      </Group>

      <Group n="05" title="Co dalej">
        <ol className="border-y border-line">
          {(chat
            ? [
                "Wklej skopiowany dokument jako pierwszą wiadomość.",
                "Przeczytaj streszczenie i odpowiedz na pytania agenta.",
                "Zatwierdzaj fazę po fazie. Po każdej agent się zatrzymuje.",
              ]
            : [
                "Rozpakuj pakiet do pustego folderu projektu.",
                `Otwórz folder w narzędziu ${tool.name} i wklej wiadomość startową z pliku PROMPT.md.`,
                "Odpowiedz na pytania agenta, potem zatwierdzaj fazę po fazie.",
              ]
          ).map((s, i) => (
            <li
              key={i}
              className="flex gap-4 border-b border-line py-3.5 text-[15.5px] last:border-b-0"
            >
              <span className="font-mono text-[13px] text-muted-foreground tnum">
                0{i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[13.5px] leading-normal text-muted-foreground">
          Szablon DESIGN.md przechodzi oficjalny linter bez błędów i ostrzeżeń.
          Po własnych zmianach sprawdź plik poleceniem{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[12.5px] text-foreground">
            npx @google/design.md lint DESIGN.md
          </code>
          .
        </p>
        <div className="mt-8 border-t border-line pt-6">
          <Button
            variant="ghost"
            onClick={() => {
              const prev = useGen.getState().project
              reset()
              usePreview.setState({ tab: "site", path: "BRIEF.md" })
              import("sonner").then(({ toast }) =>
                toast("Zaczynasz od pustego projektu", {
                  action: {
                    label: "Cofnij",
                    onClick: () => useGen.setState({ project: prev }),
                  },
                })
              )
              document
                .getElementById("kreator")
                ?.scrollIntoView({ block: "start" })
            }}
            className="text-muted-foreground"
          >
            <RotateCcwIcon data-icon="inline-start" /> Zacznij nowy projekt
          </Button>
        </div>
      </Group>
    </div>
  )
}
