"use client"

import { ArrowDownIcon } from "lucide-react"
import { DitherField } from "@/components/blocks/dither-field"
import { buttonVariants } from "@/components/ui/button"
import { loadExample } from "@/lib/gen/actions"
import { cn } from "@/lib/utils"

const rise = (i: number) => ({ animationDelay: `${120 + i * 90}ms` })

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div className="absolute inset-0 -z-10 [mask-image:radial-gradient(120%_90%_at_80%_70%,black_30%,transparent_78%)]">
        <DitherField />
      </div>
      <div className="shell flex flex-1 flex-col pt-[calc(var(--nav-h)+env(safe-area-inset-top)+clamp(24px,5vh,64px))] pb-[clamp(20px,4vh,48px)]">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
          <p
            className="animate-rise label-mono text-muted-foreground"
            style={rise(0)}
          >
            Generator briefu i instrukcji dla AI
          </p>
          <p
            className="animate-rise label-mono text-muted-foreground max-sm:hidden"
            style={rise(0)}
          >
            <span className="text-foreground">BRIEF.md</span> · DESIGN.md ·
            AGENTS.md · PROMPT.md
          </p>
        </div>

        <h1 className="mt-auto pt-[6vh] pb-[3vh] text-[clamp(46px,10.9vw,196px)] leading-[0.86] font-medium tracking-[-0.055em]">
          <span className="block animate-rise" style={rise(1)}>
            Brief
          </span>
          <span
            className="block animate-rise pb-[0.08em] pl-[0.04em] serif-em tracking-[-0.03em] whitespace-nowrap text-signal-text md:pl-[1.3em]"
            style={rise(2)}
          >
            zamiast promptu.
          </span>
        </h1>

        <div className="grid grid-cols-1 items-end gap-8 border-t border-line pt-6 md:grid-cols-12 md:gap-6 md:pt-8">
          <p
            className="animate-rise text-[clamp(18px,1.5vw,23px)] leading-[1.42] tracking-[-0.01em] md:col-span-6 lg:col-span-5"
            style={rise(3)}
          >
            Jedno zdanie wpisane w czat zostawia modelowi setki decyzji do
            zgadnięcia. Tutaj podejmujesz je po kolei, widzisz efekt na żywo i
            dostajesz komplet plików, z którymi agent AI buduje stronę lub
            aplikację.{" "}
            <span className="mark">Od pomysłu do pakietu instrukcji.</span>
          </p>
          <div
            className="flex animate-rise flex-col gap-4 md:col-span-6 md:items-end lg:col-span-6 lg:col-start-7"
            style={rise(4)}
          >
            <div className="flex flex-wrap gap-3">
              <a
                href="#kreator"
                className={cn(
                  buttonVariants({ variant: "signal", size: "xl" }),
                  "h-16 px-9 text-[17px]"
                )}
              >
                Zbuduj pakiet <ArrowDownIcon data-icon="inline-end" />
              </a>
              <button
                type="button"
                onClick={() => {
                  loadExample()
                  document
                    .getElementById("kreator")
                    ?.scrollIntoView({ block: "start" })
                }}
                className={cn(
                  buttonVariants({ variant: "outline", size: "xl" }),
                  "h-16 px-7 text-[17px]"
                )}
              >
                Zobacz na przykładzie
              </button>
            </div>
            <p className="label-mono text-muted-foreground">
              Bez konta · projekt zostaje w przeglądarce · 11 kroków
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
