import { cn } from "@/lib/utils"

export function SectionHead({
  n,
  label,
  title,
  lead,
  className,
}: {
  n: string
  label: string
  title: React.ReactNode
  lead?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        "grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-12",
        className
      )}
    >
      <p className="label-mono text-muted-foreground md:col-span-3">
        <span className="text-signal-text">{n}</span> · {label}
      </p>
      <div className="md:col-span-9">
        <h2 className="max-w-[18ch] display-2">{title}</h2>
        {lead && (
          <p className="mt-6 max-w-[56ch] text-[clamp(17px,1.25vw,20px)] leading-[1.5] text-muted-foreground">
            {lead}
          </p>
        )}
      </div>
    </header>
  )
}
