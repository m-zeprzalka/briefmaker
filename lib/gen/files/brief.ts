import { blockById, ctaTypes, kinds, type BlockId } from "@/lib/gen/catalog"
import {
  activeBlocks,
  projectName,
  purposeOf,
  slug,
  type BlockState,
  type Project,
} from "@/lib/gen/model"

export const TODO = (what: string) => `[DO UZUPEŁNIENIA: ${what}]`

const val = (text: string, what: string) => text.trim() || TODO(what)
const lines = (text: string) =>
  text
    .split("\n")
    .map((s) => s.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
const isApp = (p: Project) => p.kind === "aplikacja"
const unit = (p: Project) => (isApp(p) ? "ekran" : "sekcja")
const hasForm = (p: Project) =>
  ["form", "signup", "book", "app"].includes(p.ctaType) ||
  activeBlocks(p).some((b) =>
    ["cta", "contact", "app-form", "app-auth"].includes(b.id)
  )

const deviceText = {
  telefon: "głównie telefon",
  komputer: "głównie komputer",
  oba: "telefon i komputer po równo",
}

/** Questions the agent should ask instead of guessing, derived from empty fields. */
export function openQuestions(p: Project): string[] {
  const q: string[] = []
  if (!p.oneLiner.trim())
    q.push("Czym jest ten projekt i dla kogo, w jednym zdaniu?")
  if (!p.audience.trim()) q.push("Kto jest odbiorcą?")
  if (!p.cta.trim()) q.push("Jaka jest główna akcja i jak nazywa się przycisk?")
  if (!p.goal.trim())
    q.push("Jaki mierzalny wynik uznamy za sukces i w jakim czasie?")
  if (!p.proof.trim())
    q.push("Jaki dowód (liczba, opinia, realizacja) wspiera obietnicę?")
  if (!p.deadline.trim()) q.push("Na kiedy projekt ma być gotowy?")
  if (!p.assets.length)
    q.push("Jakie materiały dostarcza klient (logo, zdjęcia, teksty)?")
  const missing = activeBlocks(p).filter((b) =>
    blockById[b.id].fields.some((f) => !b.copy[f.key]?.trim())
  )
  if (missing.length)
    q.push(
      `Kto i kiedy dostarczy brakujące treści (${missing.length} ${isApp(p) ? "ekranów" : "sekcji"} ze znacznikiem [DO UZUPEŁNIENIA])?`
    )
  return [...lines(p.questions), ...q]
}

export function requirements(
  p: Project
): { id: string; title: string; text: string }[] {
  const out: { title: string; text: string }[] = []
  const cta = p.cta.trim() || TODO("tekst przycisku")
  const ears = ctaTypes.find((c) => c.id === p.ctaType)!.ears
  out.push({
    title: "Główna akcja",
    text: `GDY użytkownik wybierze „${cta}”, SYSTEM POWINIEN ${ears}.`,
  })
  if (hasForm(p))
    out.push({
      title: "Błąd w formularzu",
      text: "GDY użytkownik wyśle formularz z błędem w polu, SYSTEM POWINIEN pokazać komunikat pod tym polem, przenieść na nie fokus i zachować wpisane dane.",
    })
  if (isApp(p)) {
    for (const b of activeBlocks(p))
      out.push({
        title: blockById[b.id].name,
        text: `GDY użytkownik otworzy ekran „${blockById[b.id].name}”, SYSTEM POWINIEN spełnić cel ekranu: ${purposeOf(b)}`,
      })
  } else {
    out.push({
      title: "Nawigacja",
      text: "GDY użytkownik wybierze pozycję w nawigacji, SYSTEM POWINIEN przenieść go do właściwej sekcji lub podstrony i oznaczyć ją jako bieżącą.",
    })
  }
  out.push({
    title: "Telefon",
    text: "GDY widok ma szerokość 375 px, SYSTEM POWINIEN pokazać całą treść bez przewijania w poziomie, z elementami klikalnymi o wysokości co najmniej 44 px.",
  })
  out.push({
    title: "Klawiatura",
    text: "GDY użytkownik porusza się klawiszem Tab, SYSTEM POWINIEN pokazywać widoczny fokus w kolejności zgodnej z układem.",
  })
  if (p.motion !== "none")
    out.push({
      title: "Ograniczenie ruchu",
      text: "GDY system użytkownika zgłasza preferencję ograniczenia ruchu, SYSTEM POWINIEN zastąpić animacje natychmiastową zmianą stanu.",
    })
  if (p.scheme === "both")
    out.push({
      title: "Motyw",
      text: "GDY system użytkownika ma włączony tryb ciemny, SYSTEM POWINIEN pokazać ciemny motyw z DESIGN.md.",
    })
  out.push({
    title: "Braki treści",
    text: "GDY w CONTENT.md występuje znacznik [DO UZUPEŁNIENIA], SYSTEM POWINIEN pokazać go w tym miejscu bez zmian.",
  })
  if (p.dod.rodo)
    out.push({
      title: "Zgody",
      text: "GDY użytkownik nie wyraził zgody na pliki cookie, SYSTEM POWINIEN nie ładować skryptów analitycznych ani marketingowych.",
    })
  for (const r of lines(p.requirements))
    out.push({ title: "Wymaganie klienta", text: r })
  return out.map((r, i) => ({
    id: `W-${String(i + 1).padStart(2, "0")}`,
    ...r,
  }))
}

function copyLines(b: BlockState, p: Project): string[] {
  const def = blockById[b.id]
  const out: string[] = []
  for (const f of def.fields) {
    out.push(`- **${f.label}:** ${val(b.copy[f.key] ?? "", f.todo)}`)
    if (b.id === "hero" && f.key === "lead")
      out.push(`- **Przycisk:** ${val(p.cta, "tekst głównego przycisku")}`)
  }
  if (b.id === "cta")
    out.push(`- **Przycisk:** ${val(p.cta, "tekst głównego przycisku")}`)
  return out
}

export function briefMd(p: Project, opts: { full: boolean }): string {
  const kind = kinds.find((k) => k.id === p.kind)!
  const act = activeBlocks(p)
  const reqs = requirements(p)
  const questions = openQuestions(p)
  const out: string[] = []

  out.push(`# BRIEF: ${projectName(p)}`)
  out.push("")
  out.push(
    `> Cel i zakres projektu. Bez technologii: narzędzia opisuje AGENTS.md, wygląd i ton DESIGN.md${opts.full ? ", strukturę SITEMAP.md, teksty CONTENT.md" : ""}.`
  )
  out.push("")
  out.push("## 1. W jednym zdaniu")
  out.push("")
  out.push(val(p.oneLiner, "jedno zdanie: co to jest i dla kogo"))
  out.push("")
  out.push("## 2. Problem i cel")
  out.push("")
  out.push(`- **Typ projektu:** ${kind.name}`)
  out.push(
    `- **Problem:** ${val(p.problem, "jaki problem odbiorcy rozwiązuje projekt")}`
  )
  out.push(
    `- **Cel:** ${val(p.goal, "mierzalny wynik i termin, np. 30 zapytań miesięcznie po 90 dniach")}`
  )
  out.push("")
  out.push("## 3. Odbiorca i kontekst użycia")
  out.push("")
  out.push(`- **Kto:** ${val(p.audience, "kto jest odbiorcą")}`)
  out.push(
    `- **W jakiej chwili:** ${val(p.moment, "skąd i w jakiej sytuacji trafia odbiorca")}`
  )
  out.push(`- **Urządzenie:** ${deviceText[p.device]}`)
  out.push(
    `- **Forma zwracania się:** ${p.form === "ty" ? "„Ty”" : "„Państwo”"}`
  )
  out.push("")
  out.push("## 4. Główna akcja")
  out.push("")
  out.push(
    `- **Przycisk:** ${p.cta.trim() ? `„${p.cta.trim()}”` : TODO("tekst głównego przycisku")}`
  )
  out.push(
    `- **Rodzaj akcji:** ${ctaTypes.find((c) => c.id === p.ctaType)!.name.toLowerCase()}`
  )
  out.push(
    `- **Dowód, który ją wspiera:** ${val(p.proof, "liczba, opinia lub realizacja")}`
  )
  out.push("")
  out.push(
    `Każd${isApp(p) ? "y ekran" : "a sekcja"} prowadzi do tej jednej akcji. Akcje drugorzędne nie konkurują z nią wizualnie.`
  )
  out.push("")
  out.push("## 5. Zakres")
  out.push("")
  out.push(`| Nr | ${isApp(p) ? "Ekran" : "Sekcja strony głównej"} | Cel |`)
  out.push("|---|---|---|")
  act.forEach((b, i) =>
    out.push(
      `| ${i + 1} | ${blockById[b.id].name} | ${purposeOf(b).replace(/\|/g, "/")} |`
    )
  )
  if (p.pages.length) {
    out.push("")
    out.push("| Podstrona | Cel |")
    out.push("|---|---|")
    for (const pg of p.pages)
      out.push(
        `| ${pg.name || TODO("nazwa podstrony")} | ${(pg.purpose.trim() || TODO("cel podstrony")).replace(/\|/g, "/")} |`
      )
  }
  out.push("")
  out.push("## 6. Poza zakresem")
  out.push("")
  if (p.outOfScope.length) for (const s of p.outOfScope) out.push(`- ${s}`)
  else out.push(`- ${TODO("czego świadomie nie robimy w tej wersji")}`)
  out.push("")
  out.push("Niczego z tej listy nie dodawaj, nawet w uproszczonej formie.")
  out.push("")
  out.push("## 7. Wymagania i kryteria akceptacji")
  out.push("")
  out.push(
    "Zapis: GDY [warunek], SYSTEM POWINIEN [zachowanie]. Każde wymaganie da się sprawdzić obserwacją lub testem."
  )
  out.push("")
  for (const r of reqs) out.push(`- **${r.id} ${r.title}.** ${r.text}`)
  out.push("")
  out.push("## 8. Ograniczenia")
  out.push("")
  out.push(`- **Termin:** ${p.deadline.trim() || "nie podano"}`)
  out.push(
    `- **Materiały od klienta:** ${p.assets.length ? p.assets.join(", ").toLowerCase() : "nie podano"}`
  )
  out.push(`- **Dostępność:** WCAG 2.2, poziom ${p.a11y}`)
  out.push("- **Język:** polski (pl-PL)")
  if (p.dod.rodo)
    out.push(
      "- **Prawo:** RODO: informacja o administratorze danych przy formularzach, zgoda na pliki cookie przed śledzeniem"
    )
  out.push("")
  out.push("## 9. Metryki sukcesu")
  out.push("")
  out.push(`- ${val(p.goal, "wskaźnik, wartość docelowa i termin")}`)
  if (p.dod.analytics)
    out.push(
      `- Główna akcja${p.cta.trim() ? ` („${p.cta.trim()}”)` : ""} mierzona jednym zdarzeniem analitycznym.`
    )
  out.push("")
  out.push("## 10. Otwarte pytania")
  out.push("")
  if (questions.length) {
    out.push("Zadaj te pytania, zanim zaczniesz. Nie zgaduj odpowiedzi.")
    out.push("")
    for (const q of questions) out.push(`- ${q}`)
  } else out.push("Brak.")
  out.push("")

  if (!opts.full) {
    out.push("## Załącznik: treści")
    out.push("")
    out.push(
      `Używaj dosłownie. Znacznik [DO UZUPEŁNIENIA] zostaje widoczny w gotowym projekcie.`
    )
    out.push("")
    for (const b of act) {
      out.push(`### ${blockById[b.id].name}`)
      out.push("")
      out.push(...copyLines(b, p))
      out.push("")
    }
  }
  return out.join("\n")
}

const anchor = (id: BlockId) => id

export function sitemapMd(p: Project): string {
  const act = activeBlocks(p)
  const out: string[] = []
  out.push(`# SITEMAP: ${projectName(p)}`)
  out.push("")
  out.push(
    `> Struktura w kolejności budowy. Każd${isApp(p) ? "y ekran" : "a sekcja"} ma cel; teksty są w CONTENT.md pod tą samą kotwicą, wygląd w DESIGN.md.`
  )
  out.push("")
  if (isApp(p)) {
    out.push("## Ekrany")
    out.push("")
    act.forEach((b, i) => {
      const def = blockById[b.id]
      out.push(`### ${i + 1}. ${def.name}`)
      out.push("")
      out.push(`- **Cel:** ${purposeOf(b)}`)
      out.push(`- **Układ:** ${def.component}`)
      out.push(`- **Treść:** CONTENT.md → \`${anchor(b.id)}\``)
      out.push("")
    })
    out.push("## Nawigacja")
    out.push("")
    out.push(
      `- Pozycje: ${act
        .filter((b) => !["app-auth", "app-states"].includes(b.id))
        .map((b) => blockById[b.id].name)
        .join(", ")}`
    )
    out.push(
      "- Bieżący ekran jest oznaczony wizualnie i atrybutem `aria-current`."
    )
  } else {
    out.push("## / · Strona główna")
    out.push("")
    act.forEach((b, i) => {
      const def = blockById[b.id]
      out.push(`### ${i + 1}. ${def.name}`)
      out.push("")
      out.push(`- **Cel:** ${purposeOf(b)}`)
      out.push(`- **Układ:** ${def.component}`)
      out.push(`- **Treść:** CONTENT.md → \`${anchor(b.id)}\``)
      out.push("")
    })
    for (const pg of p.pages) {
      const name = pg.name.trim() || TODO("nazwa podstrony")
      out.push(`## /${slug(pg.name)} · ${name}`)
      out.push("")
      out.push(`- **Cel:** ${pg.purpose.trim() || TODO("cel podstrony")}`)
      out.push(
        "- **Sekcje:** zaproponuj układ na podstawie celu i poczekaj na akceptację, zanim zaczniesz budować."
      )
      out.push("")
    }
    out.push("## Nawigacja")
    out.push("")
    const anchors = act
      .filter((b) => !["hero", "trust", "footer", "cta"].includes(b.id))
      .map((b) => blockById[b.id].name)
    const items = [
      ...anchors.slice(0, p.pages.length ? 2 : 5),
      ...p.pages.map((x) => x.name).filter(Boolean),
    ]
    out.push(
      `- Pozycje: ${items.length ? items.join(", ") : "brak; sama nazwa i główny przycisk"}`
    )
    out.push(
      `- Główny przycisk: ${p.cta.trim() ? `„${p.cta.trim()}”` : TODO("tekst głównego przycisku")}`
    )
  }
  out.push("")
  out.push(
    `Nie dodawaj ${isApp(p) ? "ekranów" : "stron ani sekcji"} spoza tej listy.`
  )
  out.push("")
  return out.join("\n")
}

export function contentMd(p: Project): string {
  const act = activeBlocks(p)
  const ty = p.form === "ty"
  const h1 = act.find((b) => b.id === "hero")?.copy.h1?.trim() ?? ""
  const lead = act.find((b) => b.id === "hero")?.copy.lead?.trim() ?? ""
  const name = p.name.trim()
  const title =
    name && h1 && `${name} | ${h1}`.length <= 60
      ? `${name} | ${h1}`
      : name &&
          p.oneLiner.trim() &&
          `${name} | ${p.oneLiner.trim()}`.length <= 60
        ? `${name} | ${p.oneLiner.trim()}`
        : ""
  const desc = [lead, p.oneLiner.trim()].find((d) => d && d.length <= 155) ?? ""
  const out: string[] = []
  out.push(`# CONTENT: ${projectName(p)}`)
  out.push("")
  out.push(
    "> Gotowe teksty. Używaj ich dosłownie. Znacznik [DO UZUPEŁNIENIA: …] oznacza brak: zostaw go widocznego i niczego nie zmyślaj. Zasady tonu: DESIGN.md → Voice & Content Strategy."
  )
  out.push("")
  for (const b of act) {
    out.push(`## ${anchor(b.id)}`)
    out.push("")
    out.push(
      `${unit(p)[0].toUpperCase()}${unit(p).slice(1)}: ${blockById[b.id].name}`
    )
    out.push("")
    out.push(...copyLines(b, p))
    out.push("")
  }
  out.push("## mikroteksty")
  out.push("")
  if (hasForm(p)) {
    out.push(
      `- **Formularz wysłany:** ${ty ? "Dziękujemy. Twoja wiadomość dotarła." : "Dziękujemy. Wiadomość została wysłana."}`
    )
    out.push(
      `- **Pole wymagane:** ${ty ? "Uzupełnij to pole." : "Proszę uzupełnić to pole."}`
    )
    out.push(
      `- **Błędny e-mail:** ${ty ? "Sprawdź adres e-mail: brakuje znaku @." : "Proszę sprawdzić adres e-mail: brakuje znaku @."}`
    )
    out.push(
      `- **Błąd wysyłki:** ${ty ? "Nie udało się wysłać. Sprawdź połączenie i spróbuj ponownie." : "Nie udało się wysłać. Proszę sprawdzić połączenie i spróbować ponownie."}`
    )
  }
  out.push(
    `- **Strona 404:** ${ty ? "Nie ma takiej strony. Wróć na stronę główną." : "Nie ma takiej strony. Zapraszamy na stronę główną."}`
  )
  out.push("- **Link pomijający nawigację:** Przejdź do treści")
  out.push("")
  out.push("## seo")
  out.push("")
  out.push(
    `- **Tytuł strony głównej (do 60 znaków):** ${title || TODO("tytuł: nazwa i obietnica")}`
  )
  out.push(
    `- **Opis (do 155 znaków):** ${desc || TODO("jedno zdanie zachęcające do wejścia")}`
  )
  out.push(
    `- **Obraz do udostępnień (1200 × 630 px):** ${TODO("plik lub opis obrazu")}`
  )
  out.push("")
  return out.join("\n")
}

export function referencesMd(p: Project): string {
  const out: string[] = []
  out.push(`# REFERENCES: ${projectName(p)}`)
  out.push("")
  out.push(
    "> Referencje wizualne. Z każdej bierzemy tylko to, co wskazane. Nie kopiuj układu, kolorów ani tekstów w całości; obowiązują tokeny z DESIGN.md."
  )
  out.push("")
  p.refs.forEach((r, i) => {
    out.push(
      `## ${i + 1}. ${r.url.trim() || TODO("adres lub nazwa pliku w tym folderze")}`
    )
    out.push("")
    out.push(
      `- **Weź:** ${r.take.trim() || TODO("co konkretnie: rytm typografii, układ hero, sposób pokazania cen")}`
    )
    out.push(`- **Zostaw:** ${r.avoid.trim() || "kolory, kroje i teksty"}`)
    out.push("")
  })
  out.push(
    "Zrzuty ekranu referencji umieść w tym folderze i nazwij numerem z listy (np. `1-hero.png`)."
  )
  out.push("")
  return out.join("\n")
}

/** How many copy fields are still empty in active blocks. */
export function missingCopy(p: Project): { filled: number; total: number } {
  let filled = 0
  let total = 0
  for (const b of activeBlocks(p))
    for (const f of blockById[b.id].fields) {
      total++
      if (b.copy[f.key]?.trim()) filled++
    }
  return { filled, total }
}
