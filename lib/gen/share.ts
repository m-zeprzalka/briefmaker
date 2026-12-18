import { defaultProject, hydrate, type Project } from "@/lib/gen/model"

/** Only what differs from a fresh project travels in the link. */
function diff(p: Project): Partial<Project> {
  const base = defaultProject() as unknown as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(p))
    if (JSON.stringify(v) !== JSON.stringify(base[k])) out[k] = v
  if (out.blocks)
    out.blocks = p.blocks.map((b) => ({
      id: b.id,
      on: b.on,
      ...(b.purpose ? { purpose: b.purpose } : {}),
      ...(Object.keys(b.copy).length ? { copy: b.copy } : {}),
    }))
  return out as Partial<Project>
}

const toB64 = (bytes: Uint8Array) => {
  let s = ""
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

const fromB64 = (text: string) => {
  const s = atob(text.replace(/-/g, "+").replace(/_/g, "/"))
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

async function pipe(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream
) {
  const writer = stream.writable.getWriter()
  void writer.write(bytes as BufferSource)
  void writer.close()
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

/** Project → compact URL-safe string (deflate + base64url). */
export async function encodeProject(p: Project): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(diff(p)))
  if (typeof CompressionStream === "undefined") return "j" + toB64(json)
  return "z" + toB64(await pipe(json, new CompressionStream("deflate-raw")))
}

export async function decodeProject(code: string): Promise<Project | null> {
  try {
    const bytes = fromB64(code.slice(1))
    const json =
      code[0] === "z"
        ? await pipe(bytes, new DecompressionStream("deflate-raw"))
        : bytes
    return hydrate(JSON.parse(new TextDecoder().decode(json)))
  } catch {
    return null
  }
}

export const projectJson = (p: Project) => JSON.stringify(p, null, 2) + "\n"

export function parseProjectJson(text: string): Project | null {
  try {
    const raw = JSON.parse(text)
    return raw && typeof raw === "object" && raw.v === 1 ? hydrate(raw) : null
  } catch {
    return null
  }
}
