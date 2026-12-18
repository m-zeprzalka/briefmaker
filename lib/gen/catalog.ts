/**
 * Static catalogues behind the generator: project kinds, the section library,
 * visual directions, font pairs, tone words, anti-slop rules, tools and stacks.
 * UI copy is Polish; every entry also carries the English fragment that lands
 * in the generated (English) technical files.
 */

/* ——— Project kinds ——— */

export type KindId = "landing" | "firmowa" | "portfolio" | "sklep" | "aplikacja"

export type Kind = {
  id: KindId
  name: string
  desc: string
  en: string
  /** Blocks switched on when the kind is picked, in order. */
  blocks: BlockId[]
  pages: { name: string; purpose: string }[]
}

export const kinds: Kind[] = [
  {
    id: "landing",
    name: "Landing page",
    desc: "Jedna strona, jeden cel, jedna akcja.",
    en: "a single-page landing site",
    blocks: ["hero", "benefits", "steps", "faq", "cta", "footer"],
    pages: [],
  },
  {
    id: "firmowa",
    name: "Strona firmowa",
    desc: "Kilka podstron: oferta, o firmie, kontakt.",
    en: "a multi-page company website",
    blocks: [
      "hero",
      "trust",
      "features",
      "about",
      "testimonials",
      "contact",
      "footer",
    ],
    pages: [
      {
        name: "Oferta",
        purpose:
          "Zakres usług z cenami lub widełkami i jasnym następnym krokiem.",
      },
      {
        name: "O firmie",
        purpose: "Kto stoi za firmą, doświadczenie i sposób pracy.",
      },
      {
        name: "Kontakt",
        purpose: "Formularz, dane kontaktowe, godziny i dojazd.",
      },
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio",
    desc: "Prace, sposób pracy i kontakt.",
    en: "a portfolio website",
    blocks: ["hero", "showcase", "about", "steps", "contact", "footer"],
    pages: [
      {
        name: "Projekt",
        purpose: "Opis jednej realizacji: problem, rola, proces, efekt.",
      },
      {
        name: "O mnie",
        purpose: "Doświadczenie, specjalizacja i sposób współpracy.",
      },
    ],
  },
  {
    id: "sklep",
    name: "Sklep",
    desc: "Katalog, karta produktu, koszyk.",
    en: "an online store",
    blocks: [
      "hero",
      "trust",
      "showcase",
      "benefits",
      "testimonials",
      "faq",
      "footer",
    ],
    pages: [
      {
        name: "Kategoria",
        purpose: "Lista produktów z filtrowaniem i sortowaniem.",
      },
      {
        name: "Produkt",
        purpose:
          "Zdjęcia, cena, warianty, dostępność i przycisk dodania do koszyka.",
      },
      {
        name: "Koszyk",
        purpose:
          "Podsumowanie zamówienia, koszty dostawy i przejście do płatności.",
      },
    ],
  },
  {
    id: "aplikacja",
    name: "Aplikacja webowa",
    desc: "Ekrany, stany i dane zamiast sekcji.",
    en: "a web application",
    blocks: ["app-auth", "app-dashboard", "app-list", "app-form", "app-states"],
    pages: [],
  },
]

/* ——— Section and screen library ——— */

export type BlockId =
  | "hero"
  | "trust"
  | "problem"
  | "benefits"
  | "features"
  | "steps"
  | "showcase"
  | "testimonials"
  | "pricing"
  | "about"
  | "faq"
  | "cta"
  | "contact"
  | "footer"
  | "app-auth"
  | "app-dashboard"
  | "app-list"
  | "app-detail"
  | "app-form"
  | "app-settings"
  | "app-states"

export type CopyField = {
  key: string
  label: string
  ph: string
  /** What the client has to deliver when the field stays empty. */
  todo: string
  long?: boolean
}

export type Block = {
  id: BlockId
  name: string
  /** Default purpose of the block; editable, lands in SITEMAP.md. */
  purpose: string
  hint: string
  /** Layout note for SITEMAP.md. */
  component: string
  scope: "site" | "app"
  always?: boolean
  fields: CopyField[]
}

export const blocks: Block[] = [
  {
    id: "hero",
    name: "Hero",
    purpose: "W 5 sekund powiedzieć, co to jest, dla kogo i co zrobić dalej.",
    hint: "Nagłówek to obietnica. Jeden przycisk, jedna akcja.",
    component: "nagłówek, podtytuł, główny przycisk, linia z dowodem",
    scope: "site",
    always: true,
    fields: [
      {
        key: "h1",
        label: "Nagłówek",
        ph: "np. Świeża kawa w skrzynce co dwa tygodnie",
        todo: "nagłówek: obietnica w najwyżej 10 słowach",
      },
      {
        key: "lead",
        label: "Podtytuł",
        ph: "np. Palimy we wtorek, wysyłamy w środę. Pauza jednym kliknięciem.",
        todo: "jedno lub dwa zdania: dla kogo i jak to działa",
        long: true,
      },
      {
        key: "note",
        label: "Dopisek pod przyciskiem",
        ph: "np. Bez zobowiązań, rezygnacja w każdej chwili",
        todo: "krótka linia, która usuwa obawę",
      },
    ],
  },
  {
    id: "trust",
    name: "Pasek zaufania",
    purpose: "Pokazać w jednej linii, że inni już skorzystali.",
    hint: "Ocena, liczba klientów, logotypy. Tylko prawdziwe dane.",
    component: "jeden rząd: liczby, oceny lub logotypy klientów",
    scope: "site",
    fields: [
      {
        key: "items",
        label: "Co pokazać",
        ph: "np. 4,9 na 5 w 300 opiniach · 1200 klientów · od 2019 roku",
        todo: "prawdziwe liczby, oceny lub lista logotypów",
      },
    ],
  },
  {
    id: "problem",
    name: "Problem",
    purpose: "Nazwać sytuację odbiorcy jego słowami, zanim padnie rozwiązanie.",
    hint: "Dwa, trzy zdania. Bez straszenia.",
    component: "krótkie stwierdzenie i akapit rozwinięcia",
    scope: "site",
    fields: [
      {
        key: "title",
        label: "Nagłówek",
        ph: "np. Kawa z marketu traci aromat, zanim trafi na półkę",
        todo: "nagłówek nazywający problem",
      },
      {
        key: "body",
        label: "Opis",
        ph: "np. Od palenia do zakupu mija zwykle kilka miesięcy.",
        todo: "dwa, trzy zdania o sytuacji odbiorcy",
        long: true,
      },
    ],
  },
  {
    id: "benefits",
    name: "Korzyści",
    purpose: "Odpowiedzieć na pytanie „co z tego mam”, trzema konkretami.",
    hint: "Tytuł i jedno zdanie. Korzyść, nie funkcja.",
    component: "trzy pozycje: tytuł i jedno zdanie",
    scope: "site",
    fields: [
      {
        key: "b1",
        label: "Korzyść 1",
        ph: "np. Świeża: palona 48 godzin przed wysyłką",
        todo: "korzyść 1: tytuł i jedno zdanie",
      },
      {
        key: "b2",
        label: "Korzyść 2",
        ph: "np. Wygodna: mieści się w skrzynce",
        todo: "korzyść 2: tytuł i jedno zdanie",
      },
      {
        key: "b3",
        label: "Korzyść 3",
        ph: "np. Elastyczna: pauza jednym kliknięciem",
        todo: "korzyść 3: tytuł i jedno zdanie",
      },
    ],
  },
  {
    id: "features",
    name: "Oferta",
    purpose: "Pokazać zakres: usługi lub funkcje, każda z jednym zdaniem.",
    hint: "Cztery pozycje wystarczą. Reszta na podstronie.",
    component: "lista lub siatka czterech pozycji oferty",
    scope: "site",
    fields: [
      {
        key: "f1",
        label: "Pozycja 1",
        ph: "np. Projekt wnętrz: od układu po dobór materiałów",
        todo: "pozycja oferty 1",
      },
      {
        key: "f2",
        label: "Pozycja 2",
        ph: "np. Nadzór autorski: jesteśmy na budowie co tydzień",
        todo: "pozycja oferty 2",
      },
      {
        key: "f3",
        label: "Pozycja 3",
        ph: "np. Wizualizacje: trzy ujęcia każdego pomieszczenia",
        todo: "pozycja oferty 3",
      },
      {
        key: "f4",
        label: "Pozycja 4",
        ph: "np. Kosztorys: wycena przed podpisaniem umowy",
        todo: "pozycja oferty 4",
      },
    ],
  },
  {
    id: "steps",
    name: "Jak to działa",
    purpose: "Usunąć pytanie „co muszę zrobić” trzema krokami.",
    hint: "Trzy kroki. Każdy zaczyna się od czasownika.",
    component: "trzy numerowane kroki",
    scope: "site",
    fields: [
      {
        key: "s1",
        label: "Krok 1",
        ph: "np. Wybierasz smak i mielenie",
        todo: "krok 1",
      },
      {
        key: "s2",
        label: "Krok 2",
        ph: "np. Palimy kawę pod twoje zamówienie",
        todo: "krok 2",
      },
      {
        key: "s3",
        label: "Krok 3",
        ph: "np. Paczka przychodzi co dwa tygodnie",
        todo: "krok 3",
      },
    ],
  },
  {
    id: "showcase",
    name: "Realizacje",
    purpose: "Udowodnić jakość przykładami: prace, produkty lub wdrożenia.",
    hint: "Od trzech do sześciu pozycji z prawdziwymi zdjęciami.",
    component: "siatka od trzech do sześciu kart: zdjęcie, tytuł, jedno zdanie",
    scope: "site",
    fields: [
      {
        key: "title",
        label: "Nagłówek",
        ph: "np. Wybrane realizacje",
        todo: "nagłówek sekcji",
      },
      {
        key: "i1",
        label: "Pozycja 1",
        ph: "np. Dom pod lasem, Konstancin, 2025",
        todo: "pozycja 1: nazwa i jedno zdanie",
      },
      {
        key: "i2",
        label: "Pozycja 2",
        ph: "np. Apartament na Powiślu, 2024",
        todo: "pozycja 2: nazwa i jedno zdanie",
      },
      {
        key: "i3",
        label: "Pozycja 3",
        ph: "np. Biuro kancelarii, Kraków, 2024",
        todo: "pozycja 3: nazwa i jedno zdanie",
      },
    ],
  },
  {
    id: "testimonials",
    name: "Opinie",
    purpose: "Oddać głos klientom: konkretny efekt, imię i rola.",
    hint: "Wyłącznie prawdziwe cytaty, za zgodą autorów.",
    component: "dwa cytaty z imieniem i rolą autora",
    scope: "site",
    fields: [
      {
        key: "q1",
        label: "Opinia 1",
        ph: "np. „Termin dotrzymany co do dnia.” Anna, właścicielka kawiarni",
        todo: "prawdziwa opinia 1 z imieniem i rolą",
      },
      {
        key: "q2",
        label: "Opinia 2",
        ph: "np. „Pierwsze zapytania przyszły po tygodniu.” Marek, stolarz",
        todo: "prawdziwa opinia 2 z imieniem i rolą",
      },
    ],
  },
  {
    id: "pricing",
    name: "Cennik",
    purpose: "Podać ceny wprost, żeby odbiorca nie musiał o nie pytać.",
    hint: "Najwyżej trzy warianty. Jeden wyróżniony.",
    component: "najwyżej trzy warianty, jeden wyróżniony",
    scope: "site",
    fields: [
      {
        key: "p1",
        label: "Wariant 1",
        ph: "np. Start: 49 zł za paczkę 250 g",
        todo: "wariant 1: nazwa, cena, co zawiera",
      },
      {
        key: "p2",
        label: "Wariant 2",
        ph: "np. Dom: 89 zł za dwie paczki",
        todo: "wariant 2: nazwa, cena, co zawiera",
      },
      {
        key: "p3",
        label: "Wariant 3",
        ph: "np. Biuro: 240 zł za kilogram",
        todo: "wariant 3: nazwa, cena, co zawiera",
      },
    ],
  },
  {
    id: "about",
    name: "O nas",
    purpose: "Pokazać, kto za tym stoi i dlaczego można mu zaufać.",
    hint: "Fakty: od kiedy, ile projektów, jak pracujecie.",
    component: "tekst i jedno zdjęcie zespołu lub miejsca pracy",
    scope: "site",
    fields: [
      {
        key: "title",
        label: "Nagłówek",
        ph: "np. Mała palarnia z Krakowa",
        todo: "nagłówek sekcji",
      },
      {
        key: "body",
        label: "Opis",
        ph: "np. Palimy od 2019 roku, w partiach po 5 kilogramów.",
        todo: "trzy, cztery zdania o firmie lub autorze",
        long: true,
      },
    ],
  },
  {
    id: "faq",
    name: "Pytania i odpowiedzi",
    purpose: "Rozwiać wątpliwości tuż przed decyzją: cena, czas, zwrot, dane.",
    hint: "Pytania, które naprawdę padają.",
    component: "lista rozwijana, od trzech do sześciu pytań",
    scope: "site",
    fields: [
      {
        key: "q1",
        label: "Pytanie 1",
        ph: "np. Ile to kosztuje? 49 zł za paczkę, dostawa w cenie.",
        todo: "pytanie 1 z odpowiedzią",
      },
      {
        key: "q2",
        label: "Pytanie 2",
        ph: "np. Czy mogę zrezygnować? Tak, w każdej chwili.",
        todo: "pytanie 2 z odpowiedzią",
      },
      {
        key: "q3",
        label: "Pytanie 3",
        ph: "np. Kiedy dostawa? Co drugi wtorek.",
        todo: "pytanie 3 z odpowiedzią",
      },
    ],
  },
  {
    id: "cta",
    name: "Wezwanie do działania",
    purpose: "Powtórzyć główną akcję, kiedy odbiorca zna już odpowiedzi.",
    hint: "Ten sam przycisk co w hero. Formularz możliwie krótki.",
    component: "nagłówek i krótki formularz albo przycisk",
    scope: "site",
    fields: [
      {
        key: "title",
        label: "Nagłówek",
        ph: "np. Pierwsza paczka 20% taniej",
        todo: "nagłówek z ofertą lub zachętą",
      },
      {
        key: "fields",
        label: "Pola formularza",
        ph: "np. imię, e-mail",
        todo: "lista pól formularza albo „bez formularza”",
      },
    ],
  },
  {
    id: "contact",
    name: "Kontakt",
    purpose: "Dać najkrótszą drogę do rozmowy: formularz i dane kontaktowe.",
    hint: "Adres, telefon, e-mail, godziny.",
    component: "dane kontaktowe obok krótkiego formularza",
    scope: "site",
    fields: [
      {
        key: "mail",
        label: "E-mail",
        ph: "np. hej@palarniawtorek.pl",
        todo: "adres e-mail",
      },
      {
        key: "phone",
        label: "Telefon",
        ph: "np. 600 100 200",
        todo: "numer telefonu albo „bez telefonu”",
      },
      {
        key: "addr",
        label: "Adres i godziny",
        ph: "np. ul. Lipowa 4, Kraków · pn–pt 9–17",
        todo: "adres i godziny otwarcia",
      },
    ],
  },
  {
    id: "footer",
    name: "Stopka",
    purpose: "Zamknąć stronę: nazwa, kontakt, dokumenty prawne.",
    hint: "Nazwa, kontakt, polityka prywatności.",
    component: "nazwa, kontakt, linki do dokumentów",
    scope: "site",
    always: true,
    fields: [
      {
        key: "name",
        label: "Nazwa w stopce",
        ph: "np. Palarnia Wtorek sp. z o.o.",
        todo: "pełna nazwa firmy lub autora",
      },
      {
        key: "contact",
        label: "Kontakt",
        ph: "np. hej@palarniawtorek.pl",
        todo: "kontakt w stopce",
      },
    ],
  },
  {
    id: "app-auth",
    name: "Logowanie",
    purpose: "Wpuścić użytkownika do aplikacji jak najkrótszą drogą.",
    hint: "E-mail i hasło albo link logujący. Jasne komunikaty błędów.",
    component: "formularze logowania i rejestracji z walidacją i stanami błędu",
    scope: "app",
    fields: [
      {
        key: "method",
        label: "Sposób logowania",
        ph: "np. e-mail i hasło; logowanie przez Google",
        todo: "metody logowania",
      },
    ],
  },
  {
    id: "app-dashboard",
    name: "Pulpit",
    purpose: "Pokazać stan rzeczy i najbliższą czynność zaraz po wejściu.",
    hint: "Trzy, cztery liczby i jedna lista „do zrobienia”.",
    component: "wskaźniki podsumowujące i lista najbliższych czynności",
    scope: "app",
    always: true,
    fields: [
      {
        key: "metrics",
        label: "Co widać na pulpicie",
        ph: "np. dzisiejsze wizyty, wolne terminy, zaległe płatności",
        todo: "wskaźniki i listy na pulpicie",
      },
    ],
  },
  {
    id: "app-list",
    name: "Lista",
    purpose: "Pozwolić znaleźć właściwy rekord: szukanie, filtr, sortowanie.",
    hint: "Jakie rekordy? Jakie kolumny są naprawdę potrzebne?",
    component:
      "tabela lub lista z wyszukiwaniem, filtrami, sortowaniem i stronicowaniem",
    scope: "app",
    fields: [
      {
        key: "items",
        label: "Co jest na liście",
        ph: "np. pacjenci: imię i nazwisko, ostatnia wizyta, status",
        todo: "typ rekordów i kolumny",
      },
    ],
  },
  {
    id: "app-detail",
    name: "Szczegóły",
    purpose: "Zebrać wszystko o jednym rekordzie i dać akcje pod ręką.",
    hint: "Najważniejsze dane u góry, historia niżej.",
    component: "widok rekordu z głównymi akcjami i historią",
    scope: "app",
    fields: [
      {
        key: "content",
        label: "Co widać w szczegółach",
        ph: "np. dane pacjenta, historia wizyt, notatki",
        todo: "zawartość widoku szczegółów",
      },
    ],
  },
  {
    id: "app-form",
    name: "Formularz",
    purpose: "Dodać lub zmienić rekord bez pomyłek.",
    hint: "Tylko pola konieczne. Błąd pod polem, nie w okienku.",
    component: "formularz dodawania i edycji z walidacją przy polach",
    scope: "app",
    fields: [
      {
        key: "fields",
        label: "Pola formularza",
        ph: "np. imię, nazwisko, telefon, termin, uwagi",
        todo: "lista pól z oznaczeniem wymaganych",
      },
    ],
  },
  {
    id: "app-settings",
    name: "Ustawienia",
    purpose: "Dać kontrolę nad kontem i powiadomieniami.",
    hint: "Profil, hasło, powiadomienia, usunięcie konta.",
    component: "strona ustawień podzielona na grupy",
    scope: "app",
    fields: [
      {
        key: "groups",
        label: "Grupy ustawień",
        ph: "np. profil, powiadomienia, płatności",
        todo: "grupy ustawień",
      },
    ],
  },
  {
    id: "app-states",
    name: "Stany puste i błędy",
    purpose:
      "Pokazać, co się tu pojawi i jak zacząć, gdy danych jeszcze nie ma albo coś zawiodło.",
    hint: "Pusta lista mówi, co się tu pojawi i jak zacząć.",
    component: "stany pusty, ładowania i błędu dla każdej listy i formularza",
    scope: "app",
    always: true,
    fields: [
      {
        key: "empty",
        label: "Komunikat pustej listy",
        ph: "np. Nie masz jeszcze pacjentów. Dodaj pierwszego.",
        todo: "tekst stanu pustego z akcją",
      },
    ],
  },
]

export const blockById = Object.fromEntries(
  blocks.map((b) => [b.id, b])
) as Record<BlockId, Block>

/* ——— Main action ——— */

export type CtaType =
  "form" | "signup" | "buy" | "book" | "call" | "app" | "download"

export const ctaTypes: { id: CtaType; name: string; ears: string }[] = [
  {
    id: "form",
    name: "Wysłanie zapytania",
    ears: "otworzyć formularz kontaktowy, a po poprawnym wysłaniu pokazać potwierdzenie w miejscu formularza, bez przeładowania strony",
  },
  {
    id: "signup",
    name: "Zapis na listę",
    ears: "przyjąć adres e-mail, a po poprawnym zapisie pokazać potwierdzenie w miejscu formularza",
  },
  {
    id: "buy",
    name: "Zakup",
    ears: "przeprowadzić do koszyka lub płatności z widoczną ceną końcową i kosztem dostawy",
  },
  {
    id: "book",
    name: "Rezerwacja terminu",
    ears: "pokazać wolne terminy, a po wyborze potwierdzić rezerwację na ekranie i e-mailem",
  },
  {
    id: "call",
    name: "Telefon lub e-mail",
    ears: "uruchomić połączenie (tel:) albo nową wiadomość (mailto:) z właściwym adresem",
  },
  {
    id: "app",
    name: "Rejestracja w aplikacji",
    ears: "otworzyć rejestrację, a po jej zakończeniu przenieść na pulpit",
  },
  {
    id: "download",
    name: "Pobranie pliku",
    ears: "rozpocząć pobieranie pliku i pokazać jego nazwę oraz rozmiar",
  },
]

/* ——— Out of scope ——— */

export const scopeSuggestions = [
  "Blog",
  "Logowanie i konta użytkowników",
  "Płatności online",
  "Inne wersje językowe",
  "Panel administracyjny (CMS)",
  "Newsletter",
  "Czat na żywo",
  "Wyszukiwarka",
  "Tryb ciemny",
  "Animacje 3D",
]

/* ——— Tone of voice ——— */

export type ToneId =
  | "rzeczowy"
  | "cieply"
  | "pewny"
  | "spokojny"
  | "bezposredni"
  | "ekspercki"
  | "zartobliwy"
  | "elegancki"
  | "oszczedny"
  | "energiczny"
  | "opiekunczy"
  | "odwazny"

export const tones: {
  id: ToneId
  pl: string
  en: string
  means: string
  rulesOut: string
}[] = [
  {
    id: "rzeczowy",
    pl: "rzeczowy",
    en: "matter-of-fact",
    means: "facts and numbers first, one idea per sentence",
    rulesOut: "hype, superlatives and exclamation marks",
  },
  {
    id: "cieply",
    pl: "ciepły",
    en: "warm",
    means: "speaks like a helpful person across the counter",
    rulesOut: "corporate distance and jargon",
  },
  {
    id: "pewny",
    pl: "pewny",
    en: "confident",
    means: "states what the product does without hedging",
    rulesOut: "apologetic phrasing and filler qualifiers",
  },
  {
    id: "spokojny",
    pl: "spokojny",
    en: "calm",
    means: "unhurried sentences, no pressure to act now",
    rulesOut: "urgency tricks, countdowns and capital letters",
  },
  {
    id: "bezposredni",
    pl: "bezpośredni",
    en: "direct",
    means: "short sentences that start with the point",
    rulesOut: "long introductions and passive voice",
  },
  {
    id: "ekspercki",
    pl: "ekspercki",
    en: "expert",
    means: "precise terms used correctly, explained once",
    rulesOut: "vague claims and buzzwords",
  },
  {
    id: "zartobliwy",
    pl: "żartobliwy",
    en: "witty",
    means: "one light touch per screen, never at the reader's expense",
    rulesOut: "puns in buttons, error messages and legal copy",
  },
  {
    id: "elegancki",
    pl: "elegancki",
    en: "elegant",
    means: "measured, well-edited sentences with room to breathe",
    rulesOut: "slang, emoji and crowded lists",
  },
  {
    id: "oszczedny",
    pl: "oszczędny",
    en: "restrained",
    means: "says it once, in as few words as the meaning allows",
    rulesOut: "repetition and decorative adjectives",
  },
  {
    id: "energiczny",
    pl: "energiczny",
    en: "energetic",
    means: "active verbs, brisk rhythm, clear next step",
    rulesOut: "long paragraphs and neutral, flat wording",
  },
  {
    id: "opiekunczy",
    pl: "opiekuńczy",
    en: "caring",
    means: "anticipates worries and answers them plainly",
    rulesOut: "blame in error messages and fear-based persuasion",
  },
  {
    id: "odwazny",
    pl: "odważny",
    en: "bold",
    means: "takes a clear position and names what it is against",
    rulesOut: "safe, interchangeable marketing phrases",
  },
]

/* ——— Visual directions (presets) ——— */

export type DirectionId =
  "editorial" | "tech" | "soft" | "brutal" | "luxury" | "playful"
export type Scheme = "light" | "dark" | "both"
export type Tint = "brand" | "warm" | "cool" | "neutral"
export type Density = "compact" | "standard" | "airy"
export type Radius = "sharp" | "soft" | "round" | "pill"
export type Depth = "flat" | "outline" | "tonal" | "shadow"
export type Motion = "none" | "subtle" | "expressive"
export type HeroLayout = "left" | "center" | "split"
export type Imagery = "photo" | "illustration" | "type" | "product"
export type Ratio = 1.2 | 1.25 | 1.333 | 1.5

export type DesignPreset = {
  brand: string
  accent: string
  tint: Tint
  scheme: Scheme
  pair: string
  ratio: Ratio
  density: Density
  radius: Radius
  depth: Depth
  motion: Motion
  hero: HeroLayout
  imagery: Imagery
}

export type Direction = {
  id: DirectionId
  name: string
  desc: string
  feels: string
  /** English sentence for DESIGN.md → Overview. */
  en: string
  /** What the direction is explicitly not (English). */
  not: string
  preset: DesignPreset
}

export const directions: Direction[] = [
  {
    id: "editorial",
    name: "Redakcyjny",
    desc: "Duża typografia, spokojny rytm, jeden ciepły akcent.",
    feels: "jak dobrze złożony magazyn",
    en: "Editorial: the page reads like a well-set printed monograph. Large headlines carry the hierarchy, the layout is calm and information-dense, and one accent colour marks the single thing to act on.",
    not: "playful, glossy or 'startup'",
    preset: {
      brand: "#1F2937",
      accent: "#B8422E",
      tint: "warm",
      scheme: "light",
      pair: "fraunces-public",
      ratio: 1.333,
      density: "airy",
      radius: "sharp",
      depth: "outline",
      motion: "subtle",
      hero: "left",
      imagery: "photo",
    },
  },
  {
    id: "tech",
    name: "Precyzyjny",
    desc: "Siatka, kroje techniczne, kontrast i liczby na wierzchu.",
    feels: "jak narzędzie, które po prostu działa",
    en: "Precise and technical: a strict grid, tabular numbers and exact labels. Surfaces are quiet, contrast is high, and colour is reserved for state and the primary action.",
    not: "decorative, soft or illustrative",
    preset: {
      brand: "#2B5BE8",
      accent: "#16C784",
      tint: "cool",
      scheme: "dark",
      pair: "geist",
      ratio: 1.25,
      density: "standard",
      radius: "soft",
      depth: "outline",
      motion: "subtle",
      hero: "split",
      imagery: "product",
    },
  },
  {
    id: "soft",
    name: "Miękki",
    desc: "Zaokrąglenia, ciepłe tła, dużo powietrza.",
    feels: "jak spokojna rozmowa",
    en: "Soft and organic: gentle shapes, calm surfaces and generous whitespace. Nothing is loud; hierarchy comes from size and space rather than lines.",
    not: "corporate, dense or high-contrast for its own sake",
    preset: {
      brand: "#4F7A5C",
      accent: "#E9785A",
      tint: "warm",
      scheme: "light",
      pair: "dmserif-dmsans",
      ratio: 1.25,
      density: "airy",
      radius: "round",
      depth: "tonal",
      motion: "subtle",
      hero: "center",
      imagery: "photo",
    },
  },
  {
    id: "brutal",
    name: "Brutalistyczny",
    desc: "Ostre krawędzie, grube linie, ciężki krój.",
    feels: "jak plakat, którego nie da się pominąć",
    en: "Brutalist: heavy type set large, a visible grid and blunt, flat colour without gradients. Decoration is absent; structure is the ornament.",
    not: "polished, gentle or minimal-luxury",
    preset: {
      brand: "#111111",
      accent: "#FF4D00",
      tint: "neutral",
      scheme: "light",
      pair: "archivo-plex",
      ratio: 1.5,
      density: "compact",
      radius: "sharp",
      depth: "outline",
      motion: "none",
      hero: "left",
      imagery: "type",
    },
  },
  {
    id: "luxury",
    name: "Luksusowy",
    desc: "Ciemne tło, cienki szeryf, wolne tempo.",
    feels: "jak butik, w którym nikt się nie spieszy",
    en: "Quiet luxury: few elements per screen, refined type with room to breathe and wide margins. Everything is deliberate and unhurried, and the accent appears rarely.",
    not: "busy, colourful or discount-driven",
    preset: {
      brand: "#C6A15B",
      accent: "#E8DCC4",
      tint: "warm",
      scheme: "dark",
      pair: "cormorant-jost",
      ratio: 1.5,
      density: "airy",
      radius: "sharp",
      depth: "flat",
      motion: "subtle",
      hero: "center",
      imagery: "photo",
    },
  },
  {
    id: "playful",
    name: "Zabawowy",
    desc: "Żywe kolory, obłe kształty, ruch z charakterem.",
    feels: "jak produkt, który lubi swoich użytkowników",
    en: "Playful: confident colour, friendly type and clear, simple layouts. Personality comes from small details and never costs clarity.",
    not: "formal, muted or corporate",
    preset: {
      brand: "#FF5A5F",
      accent: "#FFC83D",
      tint: "brand",
      scheme: "light",
      pair: "baloo-nunito",
      ratio: 1.333,
      density: "standard",
      radius: "pill",
      depth: "shadow",
      motion: "expressive",
      hero: "split",
      imagery: "illustration",
    },
  },
]

export const directionById = Object.fromEntries(
  directions.map((d) => [d.id, d])
) as Record<DirectionId, Direction>

/* ——— Font pairs ——— */

export type FontKind = "serif" | "sans" | "display" | "mono"

export type FontPair = {
  id: string
  display: string
  body: string
  mono?: string
  displayKind: FontKind
  /** Weights requested from Google Fonts. */
  displayWght: number[]
  bodyWght: number[]
  /** Weight used for headlines. */
  heavy: number
  mood: string
  /** Specimen size factor for very wide display faces. */
  fit?: number
}

export const fontPairs: FontPair[] = [
  {
    id: "fraunces-public",
    display: "Fraunces",
    body: "Public Sans",
    displayKind: "serif",
    displayWght: [600, 800],
    bodyWght: [400, 600],
    heavy: 600,
    mood: "redakcyjna, ciepła",
  },
  {
    id: "instrument",
    display: "Instrument Serif",
    body: "Instrument Sans",
    displayKind: "serif",
    displayWght: [400],
    bodyWght: [400, 600],
    heavy: 400,
    mood: "lekka, współczesna",
  },
  {
    id: "newsreader-hanken",
    display: "Newsreader",
    body: "Hanken Grotesk",
    displayKind: "serif",
    displayWght: [500, 700],
    bodyWght: [400, 600],
    heavy: 500,
    mood: "prasowa, rzeczowa",
  },
  {
    id: "playfair-source",
    display: "Playfair Display",
    body: "Source Sans 3",
    displayKind: "serif",
    displayWght: [600, 800],
    bodyWght: [400, 600],
    heavy: 600,
    mood: "klasyczna, kontrastowa",
  },
  {
    id: "cormorant-jost",
    display: "Cormorant Garamond",
    body: "Jost",
    displayKind: "serif",
    displayWght: [500, 700],
    bodyWght: [400, 500],
    heavy: 500,
    mood: "elegancka, cienka",
  },
  {
    id: "dmserif-dmsans",
    display: "DM Serif Display",
    body: "DM Sans",
    displayKind: "serif",
    displayWght: [400],
    bodyWght: [400, 600],
    heavy: 400,
    mood: "miękka, przyjazna",
  },
  {
    id: "youngserif-karla",
    display: "Young Serif",
    body: "Karla",
    displayKind: "serif",
    displayWght: [400],
    bodyWght: [400, 600],
    heavy: 400,
    mood: "rzemieślnicza, ciepła",
    fit: 0.9,
  },
  {
    id: "bricolage-figtree",
    display: "Bricolage Grotesque",
    body: "Figtree",
    displayKind: "display",
    displayWght: [600, 800],
    bodyWght: [400, 600],
    heavy: 800,
    mood: "wyrazista, współczesna",
    fit: 0.94,
  },
  {
    id: "syne-manrope",
    display: "Syne",
    body: "Manrope",
    displayKind: "display",
    displayWght: [700, 800],
    bodyWght: [400, 600],
    heavy: 800,
    mood: "artystyczna, szeroka",
    fit: 0.72,
  },
  {
    id: "unbounded-onest",
    display: "Unbounded",
    body: "Onest",
    displayKind: "display",
    displayWght: [600, 800],
    bodyWght: [400, 600],
    heavy: 600,
    mood: "odważna, zaokrąglona",
    fit: 0.68,
  },
  {
    id: "redhat",
    display: "Red Hat Display",
    body: "Red Hat Text",
    displayKind: "sans",
    displayWght: [700, 900],
    bodyWght: [400, 500],
    heavy: 900,
    mood: "geometryczna, pewna",
    fit: 0.92,
  },
  {
    id: "geist",
    display: "Geist",
    body: "Geist",
    mono: "Geist Mono",
    displayKind: "sans",
    displayWght: [400, 500, 700],
    bodyWght: [400, 500, 700],
    heavy: 700,
    mood: "techniczna, neutralna",
    fit: 0.94,
  },
  {
    id: "plex",
    display: "IBM Plex Sans Condensed",
    body: "IBM Plex Sans",
    mono: "IBM Plex Mono",
    displayKind: "sans",
    displayWght: [600, 700],
    bodyWght: [400, 600],
    heavy: 600,
    mood: "inżynierska, zwarta",
  },
  {
    id: "archivo-plex",
    display: "Archivo Black",
    body: "IBM Plex Sans",
    mono: "IBM Plex Mono",
    displayKind: "display",
    displayWght: [400],
    bodyWght: [400, 600],
    heavy: 400,
    mood: "ciężka, plakatowa",
    fit: 0.8,
  },
  {
    id: "bigshoulders-barlow",
    display: "Big Shoulders Display",
    body: "Barlow",
    displayKind: "display",
    displayWght: [700, 900],
    bodyWght: [400, 600],
    heavy: 900,
    mood: "industrialna, wysoka",
  },
  {
    id: "baloo-nunito",
    display: "Baloo 2",
    body: "Nunito",
    displayKind: "display",
    displayWght: [600, 800],
    bodyWght: [400, 700],
    heavy: 800,
    mood: "obła, wesoła",
  },
]

export const pairById = Object.fromEntries(fontPairs.map((p) => [p.id, p]))

/** Fonts a model reaches for by default; never offered, always named in the ban list. */
export const defaultFonts = [
  "Inter",
  "Roboto",
  "Arial",
  "Open Sans",
  "Space Grotesk",
]

export const ratios: { v: Ratio; name: string; desc: string }[] = [
  { v: 1.2, name: "1,2", desc: "spokojna" },
  { v: 1.25, name: "1,25", desc: "wyważona" },
  { v: 1.333, name: "1,333", desc: "wyraźna" },
  { v: 1.5, name: "1,5", desc: "plakatowa" },
]

/* ——— Anti-slop rules ——— */

export type SlopId =
  | "fonts"
  | "gradient"
  | "emoji"
  | "lorem"
  | "stock"
  | "center"
  | "glass"
  | "shadow"
  | "scroll"

export const slopRules: { id: SlopId; pl: string; en: string }[] = [
  {
    id: "fonts",
    pl: "Inter, Roboto, Arial i kroje systemowe jako krój główny",
    en: "Don't use Inter, Roboto, Arial, Open Sans, Space Grotesk or system fonts; use only the families defined in Typography.",
  },
  {
    id: "gradient",
    pl: "Fioletowe gradienty na białym tle",
    en: "Don't use purple or blue-to-purple gradients, and no gradient at all on text.",
  },
  {
    id: "emoji",
    pl: "Emoji w roli ikon",
    en: "Don't use emoji as icons or bullets; use the icon set named in Components.",
  },
  {
    id: "lorem",
    pl: "Lorem ipsum, zmyślone liczby, opinie i logotypy",
    en: "Don't invent facts: no lorem ipsum, made-up numbers, testimonials, client logos or awards.",
  },
  {
    id: "stock",
    pl: "Generyczne zdjęcia stockowe i grafiki 3D bez związku z ofertą",
    en: "Don't use generic stock photos or decorative 3D blobs; every image shows the actual product, place or work.",
  },
  {
    id: "center",
    pl: "Wszystko wyśrodkowane i trzy identyczne karty w rzędzie",
    en: "Don't centre everything or default to three identical cards in a row; vary the layout by content.",
  },
  {
    id: "glass",
    pl: "Szkło, rozmycia i poświaty bez funkcji",
    en: "Don't add glassmorphism, background blur or glow effects.",
  },
  {
    id: "shadow",
    pl: "Cień pod każdym elementem",
    en: "Don't put a shadow under every element; follow Elevation & Depth.",
  },
  {
    id: "scroll",
    pl: "Animacja przy każdym przewinięciu",
    en: "Don't animate every element on scroll and never alter native scrolling speed.",
  },
]

/* ——— Tools and stack ——— */

export type ToolId =
  "claude-code" | "cursor" | "codex" | "copilot" | "gemini" | "chat"

export const tools: {
  id: ToolId
  name: string
  desc: string
  reads: string
}[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    desc: "Agent w terminalu lub aplikacji",
    reads: "CLAUDE.md → @AGENTS.md",
  },
  {
    id: "cursor",
    name: "Cursor",
    desc: "Edytor z agentem",
    reads: "AGENTS.md",
  },
  { id: "codex", name: "Codex", desc: "Agent OpenAI", reads: "AGENTS.md" },
  {
    id: "copilot",
    name: "GitHub Copilot",
    desc: "Agent w VS Code i na GitHubie",
    reads: "AGENTS.md + copilot-instructions.md",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    desc: "Agent Google w terminalu",
    reads: "GEMINI.md → @AGENTS.md",
  },
  {
    id: "chat",
    name: "Narzędzie czatowe",
    desc: "v0, Lovable, Bolt, czat z modelem",
    reads: "jeden dokument wklejony do rozmowy",
  },
]

export type StackId = "auto" | "next" | "astro" | "vite" | "html"
export type PkgId = "npm" | "pnpm" | "bun"

export const stacks: {
  id: StackId
  name: string
  desc: string
  en: string[]
  scripts: boolean
}[] = [
  {
    id: "auto",
    name: "Niech agent zaproponuje",
    desc: "Agent proponuje technologię i czeka na akceptację.",
    en: [],
    scripts: false,
  },
  {
    id: "next",
    name: "Next.js + Tailwind + shadcn/ui",
    desc: "Strony i aplikacje w React. Najczęstszy wybór agentów.",
    en: [
      "Next.js (App Router, current stable), React, TypeScript in strict mode",
      "Tailwind CSS v4 with tokens from tokens/theme.css",
      "shadcn/ui components, themed only through the CSS variables in tokens/theme.css",
    ],
    scripts: true,
  },
  {
    id: "astro",
    name: "Astro + Tailwind",
    desc: "Szybkie strony z treścią, mało JavaScriptu.",
    en: [
      "Astro (current stable), TypeScript in strict mode",
      "Tailwind CSS v4 with tokens from tokens/theme.css",
      "Ship zero client-side JavaScript unless a component needs interaction",
    ],
    scripts: true,
  },
  {
    id: "vite",
    name: "Vite + React + Tailwind",
    desc: "Aplikacja jednostronicowa bez serwera.",
    en: [
      "Vite, React, TypeScript in strict mode",
      "Tailwind CSS v4 with tokens from tokens/theme.css",
      "Client-side routing only where SITEMAP.md lists more than one page",
    ],
    scripts: true,
  },
  {
    id: "html",
    name: "HTML + CSS, bez budowania",
    desc: "Pliki gotowe do wrzucenia na dowolny hosting.",
    en: [
      "Plain HTML, CSS and minimal vanilla JavaScript; no build step, no framework",
      "One stylesheet that starts with the custom properties from tokens/theme.css",
      "Semantic HTML5 landmarks: header, nav, main, section, footer",
    ],
    scripts: false,
  },
]

export const hostings = [
  "Vercel",
  "Netlify",
  "Cloudflare Pages",
  "GitHub Pages",
  "Własny serwer",
]

/* ——— Definition of done ——— */

export type DodId =
  | "sitemap"
  | "criteria"
  | "contrast"
  | "keyboard"
  | "responsive"
  | "polish"
  | "placeholders"
  | "forms"
  | "seo"
  | "perf"
  | "rodo"
  | "analytics"

export const dodItems: { id: DodId; pl: string; en: string; on: boolean }[] = [
  {
    id: "sitemap",
    pl: "Każda sekcja z SITEMAP.md istnieje, w tej samej kolejności",
    en: "Every page and section in SITEMAP.md exists, in the listed order; nothing extra was added.",
    on: true,
  },
  {
    id: "criteria",
    pl: "Każde kryterium akceptacji z BRIEF.md zostało sprawdzone",
    en: "Every acceptance criterion in BRIEF.md → section 7 was checked and reported one by one.",
    on: true,
  },
  {
    id: "contrast",
    pl: "Kontrast tekstu spełnia wybrany poziom WCAG",
    en: "__CONTRAST__",
    on: true,
  },
  {
    id: "keyboard",
    pl: "Pełna obsługa z klawiatury i widoczny fokus",
    en: "Every interactive element is reachable and operable by keyboard, with a visible focus indicator.",
    on: true,
  },
  {
    id: "responsive",
    pl: "Układ sprawdzony przy 375, 768, 1280 i 1536 px",
    en: "Layout verified at 375, 768, 1280 and 1536 px: no horizontal scroll, no clipped text.",
    on: true,
  },
  {
    id: "polish",
    pl: "Polskie znaki w każdym kroju, spójniki nie zostają na końcu wiersza",
    en: "Polish typography: ą ć ę ł ń ó ś ź ż render in every font and weight; a non-breaking space follows single-letter words (a, i, o, u, w, z).",
    on: true,
  },
  {
    id: "placeholders",
    pl: "Brak lorem ipsum; braki widoczne jako [DO UZUPEŁNIENIA]",
    en: "No lorem ipsum and no invented facts; missing copy stays visible as [DO UZUPEŁNIENIA: …].",
    on: true,
  },
  {
    id: "forms",
    pl: "Formularze: etykiety, błędy pod polem, stan wysyłania i sukcesu",
    en: "Forms have visible labels, inline error messages under the field, and sending and success states.",
    on: true,
  },
  {
    id: "seo",
    pl: "Każda strona ma tytuł, opis i obraz do udostępnień",
    en: "Each page has a unique title (≤ 60 characters), meta description (≤ 155 characters) and og:image; headings form a single h1 → h2 → h3 outline.",
    on: true,
  },
  {
    id: "perf",
    pl: "Lighthouse co najmniej 90, LCP poniżej 2,5 s",
    en: "Lighthouse ≥ 90 in Performance, Accessibility, Best Practices and SEO on mobile; LCP < 2.5 s; images sized, lazy-loaded and in a modern format.",
    on: true,
  },
  {
    id: "rodo",
    pl: "RODO: zgoda przy formularzu, brak śledzenia przed zgodą",
    en: "GDPR: forms link to the privacy policy and state who processes the data; no tracking script loads before consent.",
    on: true,
  },
  {
    id: "analytics",
    pl: "Zdarzenie analityczne dla głównej akcji",
    en: "The primary action fires one analytics event; no other tracking is added.",
    on: false,
  },
]

/* ——— Client deliverables ——— */

export const assetOptions = [
  "Logo",
  "Zdjęcia",
  "Teksty",
  "Księga znaku",
  "Domena",
  "Polityka prywatności",
]

/* ——— Colour starting points ——— */

export const brandSwatches = [
  "#1F2937",
  "#2B5BE8",
  "#0E7C66",
  "#4F7A5C",
  "#B8422E",
  "#FF4D00",
  "#FF5A5F",
  "#C6A15B",
  "#6B4EFF",
  "#0B0B0A",
]
