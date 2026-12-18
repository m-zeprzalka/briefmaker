"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  EyeIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { PreviewPane } from "@/components/gen/preview/pane"
import {
  StepCel,
  StepProjekt,
  StepStruktura,
  StepTresc,
} from "@/components/gen/steps-brief"
import {
  StepJakosc,
  StepPakiet,
  StepTechnologia,
} from "@/components/gen/steps-build"
import {
  StepForma,
  StepKierunek,
  StepKolor,
  StepTypografia,
} from "@/components/gen/steps-design"
import { Button } from "@/components/ui/button"
import { defaultProject } from "@/lib/gen/model"
import { goBy, goToStep } from "@/lib/gen/nav"
import { decodeProject } from "@/lib/gen/share"
import {
  stepIndex,
  stepStatus,
  steps,
  type Phase,
  type StepId,
} from "@/lib/gen/steps"
import { usePreview } from "@/lib/gen/ui-store"
import { useGen } from "@/lib/store"
import { useMediaQuery } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"

const bodies: Record<StepId, () => React.ReactNode> = {
  projekt: StepProjekt,
  cel: StepCel,
  struktura: StepStruktura,
  tresc: StepTresc,
  kierunek: StepKierunek,
  kolor: StepKolor,
  typografia: StepTypografia,
  forma: StepForma,
  technologia: StepTechnologia,
  jakosc: StepJakosc,
  pakiet: StepPakiet,
}

const phases: Phase[] = ["Brief", "Wygląd", "Budowa", "Pakiet"]

/** Reads saved work and a project passed in the link (#p=…). Runs once. */
function useBoot() {
  useEffect(() => {
    void (async () => {
      await useGen.persist.rehydrate()
      useGen.setState({ ready: true })
      const m = /[#&]p=([\w-]+)/.exec(location.hash)
      if (!m) return
      const shared = await decodeProject(m[1])
      history.replaceState(null, "", location.pathname + location.search)
      if (!shared) return void toast.error("Link do projektu jest uszkodzony.")
      const current = useGen.getState().project
      const untouched =
        JSON.stringify({ ...current, mode: "klient" }) ===
        JSON.stringify(defaultProject())
      const apply = () => {
        useGen.getState().load(shared)
        toast.success(`Wczytano projekt z linku: ${shared.name || "bez nazwy"}`)
      }
      if (untouched) apply()
      else
        toast(
          `Link zawiera projekt „${shared.name || "bez nazwy"}”. Zastąpić bieżący?`,
          { duration: 20000, action: { label: "Wczytaj", onClick: apply } }
        )
      document.getElementById("kreator")?.scrollIntoView({ block: "start" })
    })()
  }, [])
}

function Dot({
  status,
  on,
}: {
  status: "empty" | "partial" | "done"
  on: boolean
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors",
        status === "done"
          ? "border-signal bg-signal text-signal-foreground"
          : status === "partial"
            ? "border-signal-text/70"
            : on
              ? "border-foreground"
              : "border-line-strong"
      )}
    >
      {status === "done" ? (
        <CheckIcon className="size-3" strokeWidth={3} />
      ) : status === "partial" ? (
        <i className="size-1.5 rounded-full bg-signal-text" />
      ) : null}
    </span>
  )
}

function Rail() {
  const step = useGen((s) => s.step)
  const visited = useGen((s) => s.visited)
  const project = useGen((s) => s.project)
  return (
    <nav aria-label="Kroki kreatora" className="flex flex-col gap-6">
      {phases.map((ph) => (
        <div key={ph}>
          <div className="mb-2 label-mono text-[10.5px] text-muted-foreground">
            {ph}
          </div>
          <ol className="flex flex-col">
            {steps
              .filter((s) => s.phase === ph)
              .map((s) => {
                const on = s.id === step
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => goToStep(s.id)}
                      aria-current={on ? "step" : undefined}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-full py-[7px] pr-3 pl-2 text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                        on
                          ? "bg-surface-2 font-medium text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Dot
                        status={stepStatus(project, s.id, visited)}
                        on={on}
                      />
                      <span className="min-w-0 flex-1 truncate">{s.name}</span>
                      <span className="font-mono text-[10.5px] tnum opacity-60">
                        {String(stepIndex(s.id) + 1).padStart(2, "0")}
                      </span>
                    </button>
                  </li>
                )
              })}
          </ol>
        </div>
      ))}
    </nav>
  )
}

/** Horizontal steps for narrow screens. */
function Strip() {
  const step = useGen((s) => s.step)
  const visited = useGen((s) => s.visited)
  const project = useGen((s) => s.project)
  useEffect(() => {
    document
      .querySelector(`[data-strip="${step}"]`)
      ?.scrollIntoView({ inline: "center", block: "nearest" })
  }, [step])
  return (
    <nav
      aria-label="Kroki kreatora"
      className="-mx-[var(--gutter)] no-scrollbar flex gap-1.5 overflow-x-auto px-[var(--gutter)] pb-1"
    >
      {steps.map((s, i) => {
        const on = s.id === step
        return (
          <button
            key={s.id}
            type="button"
            data-strip={s.id}
            onClick={() => goToStep(s.id)}
            aria-current={on ? "step" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-1.5 text-[14px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              on
                ? "border-foreground bg-foreground font-medium text-background"
                : "border-line text-muted-foreground"
            )}
          >
            {on ? (
              <span className="flex size-[18px] items-center justify-center rounded-full bg-background font-mono text-[10px] text-foreground tnum">
                {i + 1}
              </span>
            ) : (
              <Dot status={stepStatus(project, s.id, visited)} on={false} />
            )}
            {s.name}
          </button>
        )
      })}
    </nav>
  )
}

function PreviewSheet() {
  const open = usePreview((s) => s.open)
  const setOpen = usePreview((s) => s.setOpen)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.documentElement.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.documentElement.style.overflow = ""
      window.removeEventListener("keydown", onKey)
    }
  }, [open, setOpen])
  if (!open) return null
  return (
    <div
      role="dialog"
      aria-modal
      aria-label="Podgląd"
      className="fixed inset-0 z-[120] flex flex-col bg-background p-2 pt-[max(8px,env(safe-area-inset-top))] pb-[max(8px,env(safe-area-inset-bottom))] lg:p-5"
    >
      <div className="mb-2 flex items-center justify-between pl-2">
        <span className="label-mono text-muted-foreground">
          Podgląd na żywo
        </span>
        <Button variant="outline" size="lg" onClick={() => setOpen(false)}>
          <XIcon data-icon="inline-start" /> Zamknij
        </Button>
      </div>
      <PreviewPane className="flex-1" sheet />
    </div>
  )
}

function useInView(id: string) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = document.getElementById(id)
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: "-30% 0px -30% 0px",
    })
    io.observe(el)
    return () => io.disconnect()
  }, [id])
  return inView
}

export function Generator() {
  useBoot()
  const inView = useInView("kreator")
  const step = useGen((s) => s.step)
  const ready = useGen((s) => s.ready)
  const wide = useMediaQuery("(min-width: 1024px)")
  const setOpen = usePreview((s) => s.setOpen)
  // On a phone the preview opens as a phone.
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches)
      usePreview.setState({ vp: "phone" })
  }, [])
  const i = stepIndex(step)
  const s = steps[i]
  const Body = bodies[step]
  const prev = steps[i - 1]
  const next = steps[i + 1]

  return (
    <section
      id="kreator"
      aria-label="Kreator pakietu"
      className="relative border-t border-line"
    >
      <div className="shell grid grid-cols-1 gap-x-10 pt-8 pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:pt-12 xl:grid-cols-[176px_minmax(0,1fr)_minmax(0,1.12fr)] 2xl:gap-x-14">
        <aside className="hidden xl:block">
          <div className="sticky top-[calc(var(--nav-h)+28px)]">
            <Rail />
          </div>
        </aside>

        <div
          className={cn(
            "min-w-0 transition-opacity duration-200",
            !ready && "opacity-0"
          )}
        >
          <div className="mb-7 xl:hidden">
            <Strip />
          </div>
          <header className="mb-9">
            <p className="label-mono text-muted-foreground">
              <span className="text-signal-text">
                Krok {String(i + 1).padStart(2, "0")}
              </span>{" "}
              / {steps.length} · {s.phase}
            </p>
            <h2 className="mt-4 display-3">{s.title}</h2>
            <p className="mt-4 max-w-[56ch] text-[17px] leading-normal text-muted-foreground">
              {s.lead}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-muted-foreground">
                Zapisuje do:
              </span>
              {s.files.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    usePreview.getState().show(f)
                    if (!wide) setOpen(true)
                  }}
                  className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[11.5px] transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {f}
                </button>
              ))}
            </div>
          </header>

          <div key={step} className="animate-step">
            <Body />
          </div>

          <footer className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
            {prev ? (
              <Button
                variant="ghost"
                size="lg"
                onClick={() => goBy(-1)}
                className="text-muted-foreground"
              >
                <ArrowLeftIcon data-icon="inline-start" /> {prev.name}
              </Button>
            ) : (
              <span />
            )}
            {next && (
              <Button
                variant={next.id === "pakiet" ? "signal" : "default"}
                size="xl"
                onClick={() => goBy(1)}
              >
                Dalej: {next.name} <ArrowRightIcon data-icon="inline-end" />
              </Button>
            )}
          </footer>
        </div>

        <aside className="hidden min-w-0 lg:block">
          <div className="sticky top-[calc(var(--nav-h)+16px)] h-[calc(100svh-var(--nav-h)-32px)] min-h-[520px]">
            {wide && <PreviewPane className="h-full" />}
          </div>
        </aside>
      </div>

      {!wide && inView && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex justify-center pb-[max(14px,env(safe-area-inset-bottom))]"
          data-preview-fab
        >
          <Button
            variant="signal"
            size="xl"
            onClick={() => setOpen(true)}
            className="pointer-events-auto shadow-[0_12px_40px_-8px_rgb(0_0_0/0.6)]"
          >
            <EyeIcon data-icon="inline-start" /> Podgląd
          </Button>
        </div>
      )}
      <PreviewSheet />
    </section>
  )
}
