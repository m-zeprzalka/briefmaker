import Link from "next/link"
import { Logo } from "@/components/chrome/logo"
import { ThemeToggle } from "@/components/chrome/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const links = [
  ["#proces", "Proces"],
  ["#roznica", "Różnica"],
  ["#kreator", "Kreator"],
  ["#pakiet", "Pakiet"],
  ["#pytania", "Pytania"],
] as const

/** Solid bar, no blur: nothing here repaints while the page scrolls. */
export function Nav({ focus }: { focus?: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-[100] border-b border-line bg-background pt-[env(safe-area-inset-top)]">
      <div className="shell flex h-[var(--nav-h)] items-center gap-4">
        <Link
          href={focus ? "/" : "#top"}
          className="group flex items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo className="size-8" />
          <span className="text-[15px] font-medium tracking-tight max-[420px]:hidden">
            Od pomysłu do strony
          </span>
        </Link>
        {focus ? (
          <span className="ml-auto hidden label-mono text-muted-foreground sm:block">
            Kreator pakietu dla AI
          </span>
        ) : (
          <nav
            aria-label="Sekcje strony"
            className="ml-auto hidden items-center gap-1 lg:flex"
          >
            {links.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 text-[14.5px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
        <div
          className={cn(
            "flex items-center gap-2",
            focus ? "ml-3" : "ml-auto lg:ml-3"
          )}
        >
          <ThemeToggle />
          {focus ? (
            <Link
              href="/"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              O narzędziu
            </Link>
          ) : (
            <a
              href="#kreator"
              className={buttonVariants({ variant: "signal", size: "lg" })}
            >
              Otwórz kreator
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
