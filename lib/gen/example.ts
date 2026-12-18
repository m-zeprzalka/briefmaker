import { defaultProject, type Project } from "@/lib/gen/model"

/** A complete sample project, so the result can be seen before anything is typed. */
export function exampleProject(mode: Project["mode"]): Project {
  const p = defaultProject()
  const copy: Record<string, Record<string, string>> = {
    hero: {
      h1: "Świeża kawa w skrzynce co dwa tygodnie",
      lead: "Palimy we wtorek, wysyłamy w środę. Wybierasz smak i mielenie, resztą zajmujemy się my.",
      note: "Bez zobowiązań. Pauza jednym kliknięciem.",
    },
    benefits: {
      b1: "Świeża: palona 48 godzin przed wysyłką",
      b2: "Wygodna: paczka mieści się w skrzynce na listy",
      b3: "Elastyczna: zmieniasz smak albo robisz przerwę, kiedy chcesz",
    },
    steps: {
      s1: "Wybierasz smak i mielenie",
      s2: "Palimy kawę pod twoje zamówienie",
      s3: "Paczka przychodzi co dwa tygodnie",
    },
    faq: {
      q1: "Ile to kosztuje? 49 zł za paczkę 250 g, dostawa w cenie.",
      q2: "Czy mogę zrezygnować? Tak, w każdej chwili, bez podawania powodu.",
      q3: "Kiedy przychodzi paczka? Wysyłamy w środę, kurier dostarcza w czwartek lub piątek.",
    },
    trust: { items: "4,9 na 5 w 300 opiniach · 1200 klientów · od 2019 roku" },
    cta: { title: "Pierwsza paczka 20% taniej", fields: "imię, e-mail" },
    footer: {
      name: "Palarnia Wtorek sp. z o.o.",
      contact: "hej@palarniawtorek.pl",
    },
  }
  return {
    ...p,
    mode,
    name: "Palarnia Wtorek",
    oneLiner:
      "Subskrypcja świeżo palonej kawy dla osób, które piją ją codziennie w domu.",
    problem:
      "Kawa z marketu trafia do kubka kilka miesięcy po paleniu i traci aromat. Dobra kawa wymaga wizyt w palarni albo pamiętania o zamówieniach.",
    audience: "Osoby 25–45 lat z dużych miast",
    moment: "Wieczorem na telefonie, po kliknięciu reklamy na Instagramie",
    device: "telefon",
    cta: "Zamów pierwszą paczkę",
    ctaType: "buy",
    goal: "150 aktywnych subskrypcji w 90 dni od startu",
    proof: "4,9 na 5 w 300 opiniach · 1200 klientów · od 2019 roku",
    blocks: p.blocks.map((b) => ({
      ...b,
      on: b.on || b.id === "trust",
      copy: copy[b.id] ?? {},
    })),
    outOfScope: [
      "Blog",
      "Logowanie i konta użytkowników",
      "Inne wersje językowe",
    ],
    tones: ["cieply", "bezposredni", "rzeczowy"],
    formality: 1,
    plain: 1,
    direction: "editorial",
    brand: "#2B1D14",
    accent: "#C8553D",
    tint: "warm",
    deadline: "Start kampanii 3 listopada",
    assets: ["Logo", "Zdjęcia", "Polityka prywatności"],
  }
}
