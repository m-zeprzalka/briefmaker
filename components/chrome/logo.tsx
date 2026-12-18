import { cn } from "@/lib/utils"

/** Mark: an arrow leaving a rounded "page", i.e. from idea to address. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("shrink-0", className)}>
      <rect width="32" height="32" rx="10" fill="var(--signal)" />
      <path
        d="M11 21 21 11M13 11h8v8"
        fill="none"
        stroke="var(--signal-foreground)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
