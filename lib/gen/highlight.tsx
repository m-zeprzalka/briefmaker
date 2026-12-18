import type { ReactNode } from "react"

/* Line-based highlighter for the generated Markdown, YAML, CSS and JSON. Small on purpose. */

const INLINE =
  /(\[DO UZUPEŁNIENIA[^\]]*\])|(\*\*[^*\n]+\*\*)|(`[^`\n]+`)|(#[0-9A-Fa-f]{6}\b)|(\{[\w.-]+\})|(„[^”\n]*”)|(\boklch\([^)]*\))/g

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let i = 0
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0
    if (at > last) out.push(text.slice(last, at))
    const k = `${key}-${i++}`
    if (m[1])
      out.push(
        <span key={k} className="hl-todo">
          {m[1]}
        </span>
      )
    else if (m[2])
      out.push(
        <span key={k} className="hl-strong">
          {m[2]}
        </span>
      )
    else if (m[3])
      out.push(
        <span key={k} className="hl-code">
          {m[3]}
        </span>
      )
    else if (m[4])
      out.push(
        <span key={k} className="hl-hex">
          <i style={{ background: m[4] }} />
          {m[4]}
        </span>
      )
    else if (m[5])
      out.push(
        <span key={k} className="hl-ref">
          {m[5]}
        </span>
      )
    else if (m[6])
      out.push(
        <span key={k} className="hl-quote">
          {m[6]}
        </span>
      )
    else
      out.push(
        <span key={k} className="hl-val">
          {m[0]}
        </span>
      )
    last = at + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function highlight(
  body: string,
  lang: "md" | "css" | "json"
): ReactNode[] {
  const lines = body.replace(/\n$/, "").split("\n")
  let front = lang === "md" && lines[0] === "---"
  let fence = false
  return lines.map((line, n) => {
    const k = `l${n}`
    if (lang === "json") {
      const m = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line)
      return m
        ? [
            m[1],
            <span key={k} className="hl-key">
              {m[2]}
            </span>,
            m[3],
            ...inline(m[4], k),
          ]
        : inline(line, k)
    }
    if (lang === "css") {
      if (/^\s*(\/\*|\*)/.test(line))
        return (
          <span key={k} className="hl-dim">
            {line}
          </span>
        )
      const m = /^(\s*)(--[\w-]+)(:\s*)(.*)$/.exec(line)
      if (m) {
        const c = m[4].indexOf("/*")
        const value = c > -1 ? m[4].slice(0, c) : m[4]
        return [
          m[1],
          <span key={k} className="hl-key">
            {m[2]}
          </span>,
          m[3],
          ...inline(value, k),
          c > -1 ? (
            <span key={`${k}c`} className="hl-dim">
              {inline(m[4].slice(c), `${k}c`)}
            </span>
          ) : null,
        ]
      }
      if (/^\s*[@.:*]/.test(line))
        return (
          <span key={k} className="hl-h">
            {line}
          </span>
        )
      return line
    }
    if (front) {
      if (line === "---") {
        if (n > 0) front = false
        return (
          <span key={k} className="hl-dim">
            {line}
          </span>
        )
      }
      const m = /^(\s*(?:- )?)("?[\w-]+"?)(:)(.*)$/.exec(line)
      return m
        ? [
            m[1],
            <span key={k} className="hl-key">
              {m[2]}
            </span>,
            m[3],
            ...inline(m[4], k),
          ]
        : inline(line, k)
    }
    if (line.startsWith("```")) {
      fence = !fence
      return (
        <span key={k} className="hl-dim">
          {line}
        </span>
      )
    }
    if (fence)
      return (
        <span key={k} className="hl-val">
          {line}
        </span>
      )
    if (/^#{1,6} /.test(line))
      return (
        <span key={k} className="hl-h">
          {line}
        </span>
      )
    if (line.startsWith("> "))
      return (
        <span key={k} className="hl-dim">
          {inline(line, k)}
        </span>
      )
    const b = /^(\s*(?:[-*]|\d+\.) (?:\[[ x]\] )?)(.*)$/.exec(line)
    if (b)
      return [
        <span key={k} className="hl-dim">
          {b[1]}
        </span>,
        ...inline(b[2], k),
      ]
    if (line.startsWith("|"))
      return (
        <span key={k} className="hl-val">
          {inline(line, k)}
        </span>
      )
    return inline(line, k)
  })
}

/** Indexes of lines in `next` that were not in `prev` (order-insensitive, counts respected). */
export function changedLines(prev: string, next: string): Set<number> {
  const seen = new Map<string, number>()
  for (const l of prev.split("\n")) seen.set(l, (seen.get(l) ?? 0) + 1)
  const out = new Set<number>()
  next.split("\n").forEach((l, i) => {
    const n = seen.get(l) ?? 0
    if (n > 0) seen.set(l, n - 1)
    else if (l.trim()) out.add(i)
  })
  return out
}
