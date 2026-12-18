"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  CopyIcon,
  Maximize2Icon,
  MonitorIcon,
  MoonIcon,
  PlayIcon,
  SmartphoneIcon,
  SunIcon,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Scaled } from "@/components/gen/preview/scaled"
import { SitePreview } from "@/components/gen/preview/site"
import { copyText } from "@/lib/gen/download"
import { bytesOf, linesOf, linesText, type GenFile } from "@/lib/gen/files"
import { useFamilies } from "@/lib/gen/fonts"
import { changedLines, highlight } from "@/lib/gen/highlight"
import { AGENTS_WARN, countBy } from "@/lib/gen/lint"
import { projectName, slug } from "@/lib/gen/model"
import { goToStep } from "@/lib/gen/nav"
import { usePreview } from "@/lib/gen/ui-store"
import { usePack } from "@/lib/gen/use-pack"
import { useGen } from "@/lib/store"
import { cn } from "@/lib/utils"

const kib = (n: number) =>
  n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1).replace(".", ",")} KiB`

function IconToggle<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; icon: React.ReactNode }[]
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-full border border-line p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-label={o.label}
          title={o.label}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex size-7 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring [&_svg]:size-3.5",
            o.value === value
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.icon}
        </button>
      ))}
    </div>
  )
}

function SiteTab() {
  const { project, tokens } = usePack()
  const vp = usePreview((s) => s.vp)
  const mode = usePreview((s) => s.mode)
  const replay = usePreview((s) => s.replay)
  const shown = mode && tokens.palette[mode] ? mode : undefined
  useFamilies([tokens.fonts.display, tokens.fonts.body, tokens.fonts.mono])
  const host = `${slug(projectName(project))}.pl`
  const body = (
    <SitePreview p={project} t={tokens} vp={vp} mode={shown} replay={replay} />
  )

  if (vp === "phone")
    return (
      <div className="flex h-full items-start justify-center overflow-hidden px-4 pt-5">
        <div className="flex h-full w-full max-w-[340px] flex-col overflow-hidden rounded-t-[34px] border border-b-0 border-line-strong bg-background p-2 pb-0 shadow-[0_40px_90px_-40px_rgb(0_0_0/0.6)]">
          <div className="flex h-7 shrink-0 items-center justify-center">
            <span className="h-1 w-14 rounded-full bg-line-strong" />
          </div>
          <Scaled
            width={390}
            className="min-h-0 flex-1 [scrollbar-width:thin] overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-[22px]"
          >
            {body}
          </Scaled>
        </div>
      </div>
    )
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-3.5">
        <span className="flex gap-1.5" aria-hidden>
          <i className="size-2 rounded-full bg-line-strong" />
          <i className="size-2 rounded-full bg-line-strong" />
          <i className="size-2 rounded-full bg-line-strong" />
        </span>
        <span className="mx-auto max-w-[60%] truncate rounded-full bg-background/70 px-3 py-1 font-mono text-[11px] text-muted-foreground">
          {host}
        </span>
        <span className="w-9" />
      </div>
      <Scaled
        width={1280}
        className="min-h-0 flex-1 [scrollbar-width:thin] overflow-x-hidden overflow-y-auto overscroll-contain"
      >
        {body}
      </Scaled>
    </div>
  )
}

function useMarks(files: GenFile[]) {
  const [prev, setPrev] = useState(files)
  const [marks, setMarks] = useState<Map<string, Set<number>>>(new Map())
  if (files !== prev) {
    const next = new Map<string, Set<number>>()
    const old = new Map(prev.map((f) => [f.path, f.body]))
    for (const f of files) {
      const before = old.get(f.path)
      if (before !== undefined && before !== f.body)
        next.set(f.path, changedLines(before, f.body))
    }
    setPrev(files)
    if (next.size) setMarks(next)
  }
  return marks
}

function Code({ file, marks }: { file: GenFile; marks?: Set<number> }) {
  const lines = useMemo(
    () => highlight(file.body, file.lang),
    [file.body, file.lang]
  )
  const box = useRef<HTMLDivElement>(null)
  const first = marks?.size ? Math.min(...marks) : -1
  useEffect(() => {
    if (first < 0) return
    const el = box.current?.querySelector<HTMLElement>(`[data-n="${first}"]`)
    const host = box.current
    if (!el || !host) return
    const top = el.offsetTop
    if (
      top < host.scrollTop + 24 ||
      top > host.scrollTop + host.clientHeight - 80
    )
      host.scrollTo({ top: Math.max(0, top - 96) })
  }, [first, file.path])
  return (
    <div
      ref={box}
      className="relative h-full [scrollbar-width:thin] overflow-auto overscroll-contain"
      tabIndex={0}
      aria-label={`Zawartość pliku ${file.path}`}
    >
      <pre className="code min-w-0 py-3 font-mono text-[12.5px] leading-[1.65]">
        {lines.map((l, i) => (
          <div
            key={i}
            data-n={i}
            data-mark={marks?.has(i) ? "" : undefined}
            className="code-line"
          >
            <span className="code-n" aria-hidden>
              {i + 1}
            </span>
            <span className="code-t">{l}</span>
          </div>
        ))}
      </pre>
    </div>
  )
}

function FilesTab() {
  const { files } = usePack()
  const path = usePreview((s) => s.path)
  const show = usePreview((s) => s.show)
  const marks = useMarks(files)
  const file =
    files.find((f) => f.path === path) ??
    files.find((f) => f.path === "BRIEF.md") ??
    files[0]
  const lines = linesOf(file.body)
  const over = file.path === "AGENTS.md" && lines > AGENTS_WARN
  return (
    <div className="flex h-full min-h-0">
      <nav
        aria-label="Pliki pakietu"
        className="hidden w-[172px] shrink-0 [scrollbar-width:thin] flex-col gap-px overflow-y-auto border-r border-line py-2 min-[560px]:flex"
      >
        {files.map((f) => {
          const on = f.path === file.path
          const dir = f.path.includes("/")
            ? f.path.slice(0, f.path.lastIndexOf("/") + 1)
            : ""
          return (
            <button
              key={f.path}
              type="button"
              onClick={() => show(f.path)}
              aria-current={on || undefined}
              className={cn(
                "group flex items-center justify-between gap-2 px-3.5 py-1.5 text-left font-mono text-[12px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                on
                  ? "bg-surface-2 text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="min-w-0 truncate">
                {dir && <span className="opacity-55">{dir}</span>}
                {f.path.slice(dir.length)}
              </span>
              {marks.get(f.path)?.size ? (
                <i
                  className="size-1.5 shrink-0 rounded-full bg-signal"
                  aria-label="zmieniony"
                />
              ) : null}
            </button>
          )
        })}
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-line pr-1.5 pl-3.5">
          <label className="min-w-0 min-[560px]:hidden">
            <span className="sr-only">Plik</span>
            <select
              value={file.path}
              onChange={(e) => show(e.target.value)}
              className="max-w-full bg-transparent font-mono text-[12px] outline-none"
            >
              {files.map((f) => (
                <option key={f.path} value={f.path}>
                  {f.path}
                </option>
              ))}
            </select>
          </label>
          <span className="hidden truncate text-[12.5px] text-muted-foreground min-[560px]:block">
            {file.about}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "font-mono text-[11px] tnum",
                over ? "text-warn" : "text-muted-foreground"
              )}
            >
              {linesText(lines)} · {kib(bytesOf(file.body))}
            </span>
            <button
              type="button"
              onClick={() => copyText(file.body, `Skopiowano ${file.path}`)}
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`Kopiuj ${file.path}`}
              title="Kopiuj plik"
            >
              <CopyIcon className="size-3.5" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <Code file={file} marks={marks.get(file.path)} />
        </div>
      </div>
    </div>
  )
}

export function PreviewPane({
  className,
  sheet,
}: {
  className?: string
  sheet?: boolean
}) {
  const { tokens, files, findings } = usePack()
  const tab = usePreview((s) => s.tab)
  const setTab = usePreview((s) => s.setTab)
  const vp = usePreview((s) => s.vp)
  const setVp = usePreview((s) => s.setVp)
  const mode = usePreview((s) => s.mode)
  const setMode = usePreview((s) => s.setMode)
  const play = usePreview((s) => s.play)
  const setOpen = usePreview((s) => s.setOpen)
  const motion = useGen((s) => s.project.motion)

  const both = tokens.palette.modes.length > 1
  const current = mode && tokens.palette[mode] ? mode : tokens.palette.modes[0]
  const warns = countBy(findings, "warn") + countBy(findings, "error")
  const agents = files.find((f) => f.path === "AGENTS.md")

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-[20px] border border-line-strong bg-surface",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line px-2.5">
        <div role="tablist" aria-label="Podgląd" className="flex gap-1">
          {(
            [
              ["site", "Strona"],
              ["files", `Pliki`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                tab === id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
              {id === "files" && (
                <span
                  className={cn(
                    "font-mono text-[11px] tnum",
                    tab === id ? "opacity-70" : "opacity-80"
                  )}
                >
                  {files.length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {tab === "site" && (
            <>
              {motion !== "none" && (
                <button
                  type="button"
                  onClick={play}
                  className="flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <PlayIcon className="size-3" /> Ruch
                </button>
              )}
              {both && (
                <IconToggle
                  label="Motyw podglądu"
                  value={current}
                  onChange={setMode}
                  options={[
                    { value: "light", label: "Motyw jasny", icon: <SunIcon /> },
                    {
                      value: "dark",
                      label: "Motyw ciemny",
                      icon: <MoonIcon />,
                    },
                  ]}
                />
              )}
              <IconToggle
                label="Szerokość podglądu"
                value={vp}
                onChange={setVp}
                options={[
                  {
                    value: "desktop",
                    label: "Komputer, 1280 px",
                    icon: <MonitorIcon />,
                  },
                  {
                    value: "phone",
                    label: "Telefon, 390 px",
                    icon: <SmartphoneIcon />,
                  },
                ]}
              />
            </>
          )}
          {!sheet && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Powiększ podgląd"
              title="Powiększ podgląd"
              className="flex size-8 items-center justify-center rounded-full border border-line text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Maximize2Icon className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      <div role="tabpanel" className="min-h-0 flex-1">
        {tab === "site" ? <SiteTab /> : <FilesTab />}
      </div>

      <button
        type="button"
        onClick={() => goToStep("pakiet")}
        className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-line px-3.5 text-left font-mono text-[11px] tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {warns ? (
            <CircleAlertIcon className="size-3.5 shrink-0 text-warn" />
          ) : (
            <CircleCheckIcon className="size-3.5 shrink-0 text-signal-text" />
          )}
          <span className="truncate uppercase">
            {warns
              ? `${warns} ${warns === 1 ? "uwaga" : warns < 5 ? "uwagi" : "uwag"} do sprawdzenia`
              : "Bez uwag"}
            {" · "}kontrast {tokens.target === 7 ? "AAA" : "AA"}
          </span>
        </span>
        {agents && (
          <span className="shrink-0 uppercase tnum">
            AGENTS.md {linesOf(agents.body)}/{AGENTS_WARN} linii
          </span>
        )}
      </button>
    </div>
  )
}
