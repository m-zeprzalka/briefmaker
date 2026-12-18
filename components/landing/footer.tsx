import { ArrowUpIcon, ArrowUpRightIcon } from "lucide-react"
import { AUTHOR, TEMPLATES_DATE } from "@/lib/config"

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="shell grid grid-cols-1 gap-10 pt-[clamp(56px,9vh,110px)] md:grid-cols-12">
        <div className="flex flex-col gap-3 md:col-span-6">
          <p className="label-mono text-muted-foreground">Autor</p>
          <a
            href={AUTHOR.href}
            target="_blank"
            rel="noopener"
            className="group flex w-fit items-center gap-3 text-[clamp(28px,3vw,48px)] leading-none font-medium tracking-[-0.035em]"
          >
            <span className="link-draw">{AUTHOR.name}</span>
            <ArrowUpRightIcon className="size-7 transition-transform duration-300 group-hover:rotate-45" />
          </a>
          <p className="text-muted-foreground">{AUTHOR.role}.</p>
        </div>
        <div className="flex flex-col gap-3 text-[15.5px] text-muted-foreground md:col-span-4 md:col-start-9">
          <p>
            Szablony plików odpowiadają stanowi narzędzi na {TEMPLATES_DATE}.
            Formaty instrukcji dla agentów zmieniają się szybko, dlatego pakiet
            warto generować na świeżo.
          </p>
          <a
            href="#top"
            className="mt-2 flex h-10 w-fit items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-foreground transition-colors hover:border-signal hover:bg-signal hover:text-signal-foreground"
          >
            <ArrowUpIcon className="size-4" /> Na górę
          </a>
        </div>
      </div>
      <p
        aria-hidden
        className="pt-[clamp(48px,9vh,110px)] pb-[max(env(safe-area-inset-bottom),clamp(8px,1.4vw,20px))] text-center font-serif text-[13.4vw] leading-[0.9] tracking-[-0.03em] whitespace-nowrap text-signal-text italic select-none"
      >
        Od pomysłu do strony.
      </p>
    </footer>
  )
}
