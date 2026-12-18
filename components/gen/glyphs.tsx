import type {
  BlockId,
  Density,
  Depth,
  HeroLayout,
  Imagery,
  KindId,
  Radius,
} from "@/lib/gen/catalog"
import { cn } from "@/lib/utils"

/* Small schematic drawings used inside choice cards. They inherit colour from the card. */

const frame = "rounded-[3px] fill-none stroke-current"
const soft = "fill-current opacity-25"
const mid = "fill-current opacity-55"
const hot = "fill-[var(--signal-text)]"

function Svg({
  children,
  className,
  w = 96,
  h = 60,
}: {
  children: React.ReactNode
  className?: string
  w?: number
  h?: number
}) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className={cn("h-auto w-full text-foreground", className)}
    >
      {children}
    </svg>
  )
}

export function KindGlyph({ kind }: { kind: KindId }) {
  const page = (
    <rect
      x="1"
      y="1"
      width="94"
      height="58"
      rx="5"
      className={frame}
      strokeOpacity="0.3"
    />
  )
  if (kind === "landing")
    return (
      <Svg>
        {page}
        <rect x="10" y="10" width="46" height="6" rx="2" className={mid} />
        <rect x="10" y="20" width="30" height="3" rx="1.5" className={soft} />
        <rect x="10" y="28" width="18" height="6" rx="3" className={hot} />
        <rect x="10" y="42" width="22" height="10" rx="2" className={soft} />
        <rect x="37" y="42" width="22" height="10" rx="2" className={soft} />
        <rect x="64" y="42" width="22" height="10" rx="2" className={soft} />
      </Svg>
    )
  if (kind === "firmowa")
    return (
      <Svg>
        {page}
        <rect x="10" y="8" width="12" height="3" rx="1.5" className={mid} />
        <rect x="52" y="8" width="8" height="3" rx="1.5" className={soft} />
        <rect x="64" y="8" width="8" height="3" rx="1.5" className={soft} />
        <rect x="76" y="8" width="10" height="3" rx="1.5" className={hot} />
        <rect x="10" y="20" width="36" height="6" rx="2" className={mid} />
        <rect x="10" y="30" width="28" height="3" rx="1.5" className={soft} />
        <rect x="54" y="18" width="32" height="34" rx="3" className={soft} />
        <rect x="10" y="40" width="16" height="6" rx="3" className={hot} />
      </Svg>
    )
  if (kind === "portfolio")
    return (
      <Svg>
        {page}
        <rect x="10" y="9" width="40" height="5" rx="2" className={mid} />
        <rect x="10" y="20" width="24" height="16" rx="2" className={soft} />
        <rect x="36" y="20" width="24" height="16" rx="2" className={mid} />
        <rect x="62" y="20" width="24" height="16" rx="2" className={soft} />
        <rect x="10" y="38" width="24" height="14" rx="2" className={mid} />
        <rect x="36" y="38" width="24" height="14" rx="2" className={soft} />
        <rect x="62" y="38" width="24" height="14" rx="2" className={hot} />
      </Svg>
    )
  if (kind === "sklep")
    return (
      <Svg>
        {page}
        {[10, 37, 64].map((x) => (
          <g key={x}>
            <rect x={x} y="10" width="22" height="22" rx="2" className={soft} />
            <rect x={x} y="36" width="16" height="3" rx="1.5" className={mid} />
            <rect
              x={x}
              y="43"
              width="10"
              height="5"
              rx="2.5"
              className={x === 37 ? hot : soft}
            />
          </g>
        ))}
      </Svg>
    )
  return (
    <Svg>
      {page}
      <rect x="1" y="1" width="24" height="58" rx="5" className={soft} />
      <rect x="6" y="10" width="14" height="3" rx="1.5" className={mid} />
      <rect x="6" y="18" width="12" height="3" rx="1.5" className={soft} />
      <rect x="6" y="25" width="12" height="3" rx="1.5" className={soft} />
      <rect x="32" y="10" width="16" height="12" rx="2" className={soft} />
      <rect x="51" y="10" width="16" height="12" rx="2" className={soft} />
      <rect x="70" y="10" width="16" height="12" rx="2" className={hot} />
      <rect x="32" y="28" width="54" height="3" rx="1.5" className={mid} />
      <rect x="32" y="36" width="54" height="3" rx="1.5" className={soft} />
      <rect x="32" y="44" width="54" height="3" rx="1.5" className={soft} />
    </Svg>
  )
}

export function BlockGlyph({
  id,
  className,
}: {
  id: BlockId
  className?: string
}) {
  const g: Partial<Record<BlockId, React.ReactNode>> = {
    hero: (
      <>
        <rect x="6" y="8" width="26" height="5" rx="2" className={mid} />
        <rect x="6" y="16" width="18" height="2.5" rx="1" className={soft} />
        <rect x="6" y="23" width="12" height="5" rx="2.5" className={hot} />
      </>
    ),
    trust: (
      <>
        {[6, 18, 30].map((x) => (
          <rect
            key={x}
            x={x}
            y="15"
            width="9"
            height="5"
            rx="2"
            className={soft}
          />
        ))}
      </>
    ),
    problem: (
      <>
        <rect x="6" y="10" width="14" height="4" rx="1.5" className={mid} />
        <rect x="6" y="17" width="10" height="4" rx="1.5" className={mid} />
        <rect x="24" y="10" width="18" height="2.5" rx="1" className={soft} />
        <rect x="24" y="15" width="18" height="2.5" rx="1" className={soft} />
        <rect x="24" y="20" width="12" height="2.5" rx="1" className={soft} />
      </>
    ),
    benefits: (
      <>
        {[6, 19, 32].map((x) => (
          <rect
            key={x}
            x={x}
            y="9"
            width="10.5"
            height="18"
            rx="2"
            className={soft}
          />
        ))}
      </>
    ),
    features: (
      <>
        {[
          [6, 8],
          [25, 8],
          [6, 19],
          [25, 19],
        ].map(([x, y]) => (
          <rect
            key={`${x}${y}`}
            x={x}
            y={y}
            width="17"
            height="9"
            rx="2"
            className={soft}
          />
        ))}
      </>
    ),
    steps: (
      <>
        {[9, 24, 39].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="14" r="3.5" className={i === 0 ? hot : mid} />
            <rect
              x={x - 5}
              y="21"
              width="10"
              height="2.5"
              rx="1"
              className={soft}
            />
          </g>
        ))}
        <rect x="13" y="13.4" width="7" height="1.2" className={soft} />
        <rect x="28" y="13.4" width="7" height="1.2" className={soft} />
      </>
    ),
    showcase: (
      <>
        {[6, 19, 32].map((x) => (
          <g key={x}>
            <rect
              x={x}
              y="8"
              width="10.5"
              height="12"
              rx="1.5"
              className={mid}
            />
            <rect x={x} y="23" width="8" height="2.5" rx="1" className={soft} />
          </g>
        ))}
      </>
    ),
    testimonials: (
      <>
        <rect x="6" y="9" width="17" height="18" rx="2" className={soft} />
        <rect x="25" y="9" width="17" height="18" rx="2" className={soft} />
        <rect x="9" y="13" width="10" height="2.5" rx="1" className={mid} />
        <rect x="28" y="13" width="10" height="2.5" rx="1" className={mid} />
      </>
    ),
    pricing: (
      <>
        <rect x="6" y="11" width="10.5" height="16" rx="2" className={soft} />
        <rect x="19" y="8" width="10.5" height="19" rx="2" className={hot} />
        <rect x="32" y="11" width="10.5" height="16" rx="2" className={soft} />
      </>
    ),
    about: (
      <>
        <rect x="6" y="9" width="16" height="18" rx="2" className={mid} />
        <rect x="26" y="11" width="16" height="3" rx="1" className={mid} />
        <rect x="26" y="17" width="16" height="2.5" rx="1" className={soft} />
        <rect x="26" y="22" width="11" height="2.5" rx="1" className={soft} />
      </>
    ),
    faq: (
      <>
        {[9, 16, 23].map((y) => (
          <g key={y}>
            <rect x="6" y={y} width="28" height="2.5" rx="1" className={mid} />
            <rect x="39" y={y} width="3" height="2.5" rx="1" className={soft} />
          </g>
        ))}
      </>
    ),
    cta: (
      <>
        <rect x="5" y="8" width="38" height="20" rx="3" className={soft} />
        <rect x="9" y="13" width="14" height="4" rx="1.5" className={mid} />
        <rect
          x="27"
          y="12"
          width="12"
          height="4"
          rx="1.5"
          className="fill-none stroke-current opacity-50"
        />
        <rect x="27" y="19" width="12" height="5" rx="2.5" className={hot} />
      </>
    ),
    contact: (
      <>
        <rect x="6" y="10" width="14" height="3" rx="1" className={mid} />
        <rect x="6" y="16" width="10" height="2.5" rx="1" className={soft} />
        <rect x="6" y="21" width="12" height="2.5" rx="1" className={soft} />
        <rect x="24" y="9" width="18" height="18" rx="2" className={soft} />
      </>
    ),
    footer: (
      <>
        <rect x="5" y="20" width="38" height="0.8" className={mid} />
        <rect x="6" y="24" width="10" height="2.5" rx="1" className={mid} />
        <rect x="30" y="24" width="12" height="2.5" rx="1" className={soft} />
      </>
    ),
    "app-auth": (
      <>
        <rect x="14" y="7" width="20" height="22" rx="3" className={soft} />
        <rect
          x="18"
          y="12"
          width="12"
          height="3"
          rx="1"
          className="fill-none stroke-current opacity-50"
        />
        <rect
          x="18"
          y="17"
          width="12"
          height="3"
          rx="1"
          className="fill-none stroke-current opacity-50"
        />
        <rect x="18" y="22" width="12" height="4" rx="2" className={hot} />
      </>
    ),
    "app-dashboard": (
      <>
        {[6, 19, 32].map((x, i) => (
          <rect
            key={x}
            x={x}
            y="8"
            width="10.5"
            height="8"
            rx="1.5"
            className={i === 0 ? hot : soft}
          />
        ))}
        <rect x="6" y="19" width="36.5" height="9" rx="1.5" className={soft} />
      </>
    ),
    "app-list": (
      <>
        {[9, 14.5, 20, 25.5].map((y, i) => (
          <rect
            key={y}
            x="6"
            y={y}
            width="36"
            height="3"
            rx="1"
            className={i === 0 ? mid : soft}
          />
        ))}
      </>
    ),
    "app-detail": (
      <>
        <rect x="6" y="8" width="20" height="4" rx="1.5" className={mid} />
        <rect x="6" y="15" width="24" height="13" rx="2" className={soft} />
        <rect x="33" y="15" width="9.5" height="13" rx="2" className={soft} />
      </>
    ),
    "app-form": (
      <>
        {[8, 15].map((y) => (
          <rect
            key={y}
            x="6"
            y={y}
            width="30"
            height="4.5"
            rx="1.5"
            className="fill-none stroke-current opacity-50"
          />
        ))}
        <rect x="6" y="23" width="12" height="5" rx="2.5" className={hot} />
      </>
    ),
    "app-settings": (
      <>
        {[9, 16, 23].map((y, i) => (
          <g key={y}>
            <rect x="6" y={y} width="20" height="2.5" rx="1" className={soft} />
            <rect
              x="35"
              y={y - 1}
              width="7.5"
              height="4"
              rx="2"
              className={i === 1 ? hot : mid}
            />
          </g>
        ))}
      </>
    ),
    "app-states": (
      <>
        <rect
          x="6"
          y="7"
          width="36"
          height="22"
          rx="3"
          className="fill-none stroke-current opacity-40"
          strokeDasharray="2 2"
        />
        <rect x="17" y="14" width="14" height="2.5" rx="1" className={mid} />
        <rect x="19" y="20" width="10" height="4" rx="2" className={hot} />
      </>
    ),
  }
  return (
    <Svg w={48} h={36} className={className}>
      {g[id]}
    </Svg>
  )
}

export function HeroGlyph({ v }: { v: HeroLayout }) {
  return (
    <Svg className="p-3">
      {v === "left" && (
        <>
          <rect x="8" y="14" width="64" height="8" rx="2" className={mid} />
          <rect x="8" y="26" width="44" height="8" rx="2" className={mid} />
          <rect x="8" y="40" width="34" height="3" rx="1.5" className={soft} />
          <rect x="8" y="48" width="22" height="7" rx="3.5" className={hot} />
        </>
      )}
      {v === "center" && (
        <>
          <rect x="20" y="10" width="56" height="7" rx="2" className={mid} />
          <rect x="30" y="21" width="36" height="3" rx="1.5" className={soft} />
          <rect x="37" y="28" width="22" height="7" rx="3.5" className={hot} />
          <rect x="16" y="41" width="64" height="16" rx="3" className={soft} />
        </>
      )}
      {v === "split" && (
        <>
          <rect x="8" y="14" width="34" height="7" rx="2" className={mid} />
          <rect x="8" y="25" width="26" height="7" rx="2" className={mid} />
          <rect x="8" y="37" width="30" height="3" rx="1.5" className={soft} />
          <rect x="8" y="45" width="20" height="7" rx="3.5" className={hot} />
          <rect x="50" y="10" width="38" height="44" rx="3" className={soft} />
        </>
      )}
    </Svg>
  )
}

export function DensityGlyph({ v }: { v: Density }) {
  const gap = { compact: 3, standard: 7, airy: 12 }[v]
  const rows = { compact: 5, standard: 4, airy: 3 }[v]
  return (
    <Svg className="p-3">
      {Array.from({ length: rows }, (_, i) => (
        <rect
          key={i}
          x="10"
          y={8 + i * (7 + gap)}
          width={i === 0 ? 50 : 76}
          height="7"
          rx="2"
          className={i === 0 ? mid : soft}
        />
      ))}
    </Svg>
  )
}

export function RadiusGlyph({ v }: { v: Radius }) {
  const r = { sharp: 0, soft: 4, round: 9, pill: 14 }[v]
  return (
    <Svg className="p-3">
      <rect
        x="14"
        y="8"
        width="68"
        height="28"
        rx={Math.min(r, 14)}
        className={soft}
      />
      <rect
        x="14"
        y="42"
        width="38"
        height="12"
        rx={v === "pill" ? 6 : Math.min(r, 6)}
        className={hot}
      />
    </Svg>
  )
}

export function DepthGlyph({ v }: { v: Depth }) {
  return (
    <div
      aria-hidden
      className="flex h-[76px] items-center justify-center gap-2.5 bg-background/60 px-4"
    >
      {[0, 1].map((i) => (
        <span
          key={i}
          className={cn(
            "block h-10 flex-1 rounded-md",
            v === "flat" && "bg-transparent",
            v === "outline" && "border border-line-strong",
            v === "tonal" && (i ? "bg-surface-2" : "bg-foreground/15"),
            v === "shadow" &&
              "bg-foreground/[0.14] shadow-[0_1px_0_rgb(255_255_255/0.12)_inset,0_14px_18px_-8px_rgb(0_0_0/0.9)]"
          )}
        >
          {v === "flat" && (
            <span className="mt-3 block h-1.5 w-3/4 rounded-full bg-foreground/45" />
          )}
          {v === "flat" && (
            <span className="mt-1.5 block h-1.5 w-1/2 rounded-full bg-foreground/20" />
          )}
        </span>
      ))}
    </div>
  )
}

export function ImageryGlyph({ v }: { v: Imagery }) {
  return (
    <Svg className="p-3">
      {v === "photo" && (
        <>
          <rect x="14" y="8" width="68" height="44" rx="4" className={soft} />
          <circle cx="34" cy="22" r="5" className={mid} />
          <path
            d="M14 46 36 30l14 10 12-8 20 14v2a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4Z"
            className={mid}
          />
        </>
      )}
      {v === "illustration" && (
        <>
          <rect x="14" y="8" width="68" height="44" rx="4" className={soft} />
          <circle cx="40" cy="38" r="14" className={mid} />
          <circle cx="62" cy="22" r="8" className={hot} />
        </>
      )}
      {v === "type" && (
        <>
          <rect x="14" y="8" width="68" height="44" rx="4" className={soft} />
          <text
            x="48"
            y="43"
            textAnchor="middle"
            fontSize="34"
            fontWeight="700"
            className="fill-current opacity-70"
          >
            Aa
          </text>
        </>
      )}
      {v === "product" && (
        <>
          <rect x="14" y="8" width="68" height="44" rx="4" className={soft} />
          <rect
            x="22"
            y="16"
            width="52"
            height="30"
            rx="3"
            className="fill-[var(--background)]"
          />
          <rect x="27" y="22" width="20" height="3" rx="1.5" className={mid} />
          <rect x="27" y="29" width="42" height="3" rx="1.5" className={soft} />
          <rect x="27" y="36" width="14" height="5" rx="2.5" className={hot} />
        </>
      )}
    </Svg>
  )
}
