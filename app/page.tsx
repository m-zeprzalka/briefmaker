import { Generator } from "@/components/gen/generator"
import { Compare } from "@/components/landing/compare"
import { Faq } from "@/components/landing/faq"
import { Footer } from "@/components/landing/footer"
import { Hero } from "@/components/landing/hero"
import { Nav } from "@/components/landing/nav"
import { Pack } from "@/components/landing/pack"
import { Process } from "@/components/landing/process"
import { SectionHead } from "@/components/landing/section"

export default function Page() {
  return (
    <>
      <a
        href="#kreator"
        className="fixed top-3 left-3 z-[260] -translate-y-24 rounded-full bg-signal px-5 py-3 text-sm font-medium text-signal-foreground transition-transform focus:translate-y-0"
      >
        Przejdź do kreatora
      </a>
      <Nav />
      <main>
        <Hero />
        <Process />
        <Compare />
        <div className="border-t border-line pt-[clamp(72px,12vh,150px)] pb-[clamp(32px,5vh,56px)]">
          <div className="shell">
            <SectionHead
              n="03"
              label="Kreator"
              title="Jedenaście kroków, jeden pakiet."
              lead="Po lewej decyzje, po prawej strona i pliki, które z nich powstają. Praca zapisuje się sama, można wrócić w dowolnej chwili."
            />
          </div>
        </div>
        <Generator />
        <Pack />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
