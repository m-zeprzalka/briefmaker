import type { Metadata } from "next"
import { Generator } from "@/components/gen/generator"
import { Nav } from "@/components/landing/nav"

export const metadata: Metadata = {
  title: "Kreator pakietu dla AI · Od pomysłu do strony",
  description:
    "Jedenaście kroków od pomysłu do kompletu plików dla agenta AI, z podglądem strony na żywo.",
}

/** The wizard alone, for sending straight to a client. */
export default function Page() {
  return (
    <>
      <Nav focus />
      <main className="pt-[calc(var(--nav-h)+env(safe-area-inset-top))] [&>section]:border-t-0">
        <Generator />
      </main>
    </>
  )
}
