"use client"

import { CheckIcon } from "lucide-react"
import { useId } from "react"
import { Switch } from "@/components/ui/switch"
import { useProject } from "@/lib/store"
import { cn } from "@/lib/utils"

/* Shared controls of the generator. One visual language: mono labels, hairlines, underlined fields, pill choices. */

export const inputClass =
  "w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-2.5 text-[17px] tracking-[-0.005em] outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-foreground/50 focus-visible:border-ring"

export function Group({
  n,
  title,
  hint,
  aside,
  children,
  className,
}: {
  n?: string
  title: string
  hint?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-t border-line pt-6", className)}>
      <div className="mb-5 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h3 className="flex items-baseline gap-3 label-mono text-foreground">
            {n && <span className="text-muted-foreground">{n}</span>}
            {title}
          </h3>
          {hint && (
            <p className="mt-2 max-w-[58ch] text-[14.5px] leading-normal text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      {children}
    </section>
  )
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  placeholder,
  long,
  big,
  aside,
  invalid,
  maxLength,
  className,
}: {
  label: string
  hint?: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  long?: boolean
  big?: boolean
  aside?: React.ReactNode
  invalid?: boolean
  maxLength?: number
  className?: string
}) {
  const id = useId()
  const cls = cn(
    inputClass,
    big && "py-3 text-[clamp(20px,1.7vw,26px)] font-medium tracking-[-0.015em]",
    long && "field-sizing-content min-h-[2.9em] resize-none leading-[1.45]",
    invalid && "border-warn focus-visible:border-warn"
  )
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex min-h-5 items-center justify-between gap-4">
        <label
          htmlFor={id}
          className="flex items-center gap-2 text-[13.5px] font-medium text-foreground"
        >
          {label}
          {value.trim() && !invalid && (
            <CheckIcon
              className="size-3.5 text-signal-text"
              aria-label="uzupełnione"
            />
          )}
        </label>
        {aside}
      </div>
      {long ? (
        <textarea
          id={id}
          rows={1}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cls}
        />
      )}
      {hint && (
        <p className="mt-1.5 text-[13px] leading-snug text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

/** Radio cards. Native radios keep arrow-key navigation and form semantics. */
export function Choice<T extends string | number>({
  label,
  value,
  onChange,
  options,
  columns = "sm:grid-cols-2",
  compact,
  className,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: {
    value: T
    title: string
    desc?: string
    visual?: React.ReactNode
    meta?: string
  }[]
  columns?: string
  /** Small cards in three or four columns: the border alone marks the choice. */
  compact?: boolean
  className?: string
}) {
  const name = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid grid-cols-1 gap-2.5", columns, className)}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <label
            key={String(o.value)}
            className={cn(
              "group relative flex cursor-pointer flex-col overflow-hidden rounded-[14px] border bg-surface/60 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              on
                ? "border-ring bg-surface"
                : "border-line hover:border-line-strong"
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={on}
              onChange={() => onChange(o.value)}
            />
            {o.visual && <div className="border-b border-line">{o.visual}</div>}
            <div
              className={cn(
                "flex items-start justify-between gap-3",
                compact ? "px-3 py-2.5" : "px-4 py-3.5"
              )}
            >
              <div className="min-w-0">
                <div
                  className={cn(
                    "leading-tight font-medium tracking-[-0.01em]",
                    compact ? "text-[14.5px]" : "text-[15.5px]",
                    compact && !on && "text-muted-foreground"
                  )}
                >
                  {o.title}
                </div>
                {o.desc && (
                  <div
                    className={cn(
                      "mt-1 leading-snug text-muted-foreground",
                      compact ? "text-[12.5px]" : "text-[13.5px]"
                    )}
                  >
                    {o.desc}
                  </div>
                )}
                {o.meta && (
                  <div className="mt-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                    {o.meta}
                  </div>
                )}
              </div>
              {compact ? (
                on && (
                  <CheckIcon
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0 text-signal-text"
                    strokeWidth={3}
                  />
                )
              ) : (
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors",
                    on
                      ? "border-signal bg-signal text-signal-foreground"
                      : "border-line-strong text-transparent"
                  )}
                >
                  <CheckIcon className="size-3" strokeWidth={3} />
                </span>
              )}
            </div>
          </label>
        )
      })}
    </div>
  )
}

/** Compact single choice: a row of pills. */
export function Segmented<T extends string | number>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  className?: string
}) {
  const name = useId()
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex flex-wrap gap-1 rounded-full border border-line bg-surface/60 p-1",
        className
      )}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <label
            key={String(o.value)}
            className={cn(
              "cursor-pointer rounded-full px-3.5 py-1.5 text-[14px] leading-none font-medium whitespace-nowrap transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              on
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={on}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        )
      })}
    </div>
  )
}

/** Multi-select chips with an optional cap. */
export function Chips<T extends string>({
  label,
  values,
  onChange,
  options,
  max,
}: {
  label: string
  values: T[]
  onChange: (v: T[]) => void
  options: { value: T; label: string }[]
  max?: number
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = values.includes(o.value)
        const full = !on && max !== undefined && values.length >= max
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={full}
            onClick={() =>
              onChange(
                on ? values.filter((v) => v !== o.value) : [...values, o.value]
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[14px] leading-none font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35",
              on
                ? "border-foreground bg-foreground text-background"
                : "border-line-strong text-foreground hover:bg-surface"
            )}
          >
            {on && <CheckIcon className="size-3.5" strokeWidth={2.6} />}
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function ToggleRow({
  checked,
  onChange,
  title,
  desc,
  locked,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  title: string
  desc?: string
  locked?: boolean
}) {
  const id = useId()
  return (
    <div className="flex items-start gap-4 border-b border-line py-3.5 last:border-b-0">
      <Switch
        id={id}
        checked={checked}
        disabled={locked}
        onCheckedChange={onChange}
        className="mt-0.5 data-checked:bg-signal dark:data-checked:bg-signal"
      />
      <label
        htmlFor={id}
        className={cn(
          "min-w-0 flex-1 cursor-pointer text-[15px] leading-snug",
          !checked && "text-muted-foreground"
        )}
      >
        {title}
        {desc && (
          <span className="mt-0.5 block text-[13px] text-muted-foreground">
            {desc}
          </span>
        )}
      </label>
    </div>
  )
}

/** Five-step slider between two named poles. */
export function Scale({
  label,
  left,
  right,
  value,
  onChange,
}: {
  label: string
  left: string
  right: string
  value: number
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="text-[13.5px] font-medium">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={4}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-3 w-full"
      />
      <div className="mt-1.5 flex justify-between text-[13px] text-muted-foreground">
        <span className={cn(value < 2 && "text-foreground")}>{left}</span>
        <span className={cn(value > 2 && "text-foreground")}>{right}</span>
      </div>
    </div>
  )
}

/** Content that only the Pro view shows. Same data, more detail. */
export function Pro({ children }: { children: React.ReactNode }) {
  const pro = useProject((p) => p.mode === "pro")
  return pro ? <>{children}</> : null
}

export function ProTag() {
  return (
    <span className="rounded-full border border-line-strong px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
      Pro
    </span>
  )
}

export function Note({
  children,
  tone = "muted",
}: {
  children: React.ReactNode
  tone?: "muted" | "warn"
}) {
  return (
    <p
      className={cn(
        "rounded-[12px] border px-4 py-3 text-[14px] leading-normal",
        tone === "warn"
          ? "border-warn/40 text-warn"
          : "border-line text-muted-foreground"
      )}
    >
      {children}
    </p>
  )
}
