# Od pomysłu do strony

Kreator, który prowadzi od pomysłu do kompletu plików dla agenta AI: `BRIEF.md`, `DESIGN.md`, `AGENTS.md`, `PROMPT.md` i pozostałych. Każda decyzja ma podgląd na żywo: makietę strony zbudowaną z wybranych tokenów oraz pliki, które z niej powstają.

Projekt wyrósł ze strony do zajęć „Od pomysłu do adresu” (20.10.2026). Zachowuje jej język wizualny, a zamiast scenariusza zajęć zawiera jedno narzędzie.

## Uruchomienie

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # wersja produkcyjna
npm run typecheck && npm run lint
```

Strona nie potrzebuje serwera ani bazy. Projekt użytkownika zapisuje się w `localStorage`, link do projektu przenosi dane w adresie (`#p=…`).

## Co jest gdzie

| Ścieżka | Zawartość |
|---|---|
| `app/page.tsx` | Strona główna: hero, proces, porównanie, kreator, pakiet, pytania |
| `app/kreator/page.tsx` | Sam kreator, do wysłania klientowi |
| `components/landing/` | Sekcje strony głównej |
| `components/gen/` | Kreator: kroki, kontrolki, podgląd strony i plików |
| `lib/gen/model.ts` | Typ `Project`: wszystko, o czym decyduje użytkownik |
| `lib/gen/catalog.ts` | Katalogi: typy projektów, sekcje, kierunki, pary krojów, ton, reguły |
| `lib/gen/derive.ts`, `color.ts` | Tokeny wyliczane z decyzji: paleta ról w OKLCH, kontrast WCAG, skala typograficzna |
| `lib/gen/files/` | Szablony plików pakietu |
| `lib/gen/lint.ts` | Kontrola: braki, kontrast, długość `AGENTS.md`, struktura `DESIGN.md`, sprzeczności |
| `lib/gen/zip.ts`, `share.ts` | Archiwum ZIP i link z projektem, bez zależności |
| `public/fonts/` | Kroje do podglądu, serwowane lokalnie |

Generowanie jest deterministyczne: te same decyzje dają te same pliki. Nie ma tu wywołań modelu.

## Pakiet, który powstaje

| Plik | Rola |
|---|---|
| `AGENTS.md` | Jedyne źródło reguł: kolejność czytania plików, zakazy, definicja „gotowe” |
| `CLAUDE.md`, `GEMINI.md` | Jednolinijkowe adaptery `@AGENTS.md` |
| `BRIEF.md` | Cel, odbiorca, zakres, wymagania w zapisie GDY…, SYSTEM POWINIEN… |
| `SITEMAP.md`, `CONTENT.md` | Struktura z celem każdej sekcji i gotowe teksty |
| `DESIGN.md` | Tokeny w YAML i dziesięć sekcji zgodnie ze specyfikacją Google Labs (wersja alpha) |
| `tokens/theme.css`, `tokens/tokens.json` | Te same tokeny dla Tailwind v4 i shadcn/ui oraz w formacie W3C Design Tokens |
| `TASKS.md`, `PROMPT.md` | Fazy pracy i pierwsza wiadomość do agenta |

Zasady, których trzymają się szablony:

- jedna decyzja mieszka w jednym pliku, `AGENTS.md` tylko wskazuje;
- `AGENTS.md` mieści się w 150 liniach;
- puste pole staje się znacznikiem `[DO UZUPEŁNIENIA: …]` i pytaniem w `BRIEF.md`, nigdy zmyślonym tekstem;
- pliki techniczne są po angielsku, pliki dla klienta po polsku.

## Jak zmieniać

- **Nowy kierunek wizualny, sekcja, ton lub reguła:** `lib/gen/catalog.ts`. Każdy wpis ma polski opis do interfejsu i angielski fragment do plików.
- **Nowa para krojów:** dopisz ją do `fontPairs`, potem uruchom `python3 scripts/fonts.py` (wymaga `pip install fonttools brotli`). Skrypt pobiera pliki z Fontsource, sprawdza polskie znaki w każdej grubości i generuje `public/fonts/`.
- **Treść plików:** `lib/gen/files/*.ts`. Po zmianach w `design.ts` sprawdź wynik oficjalnym linterem:

```bash
npx @google/design.md lint DESIGN.md
```

Szablon `DESIGN.md` był sprawdzany tym linterem (wersja 0.5.0) na 400 losowych konfiguracjach: zero błędów i ostrzeżeń. `tokens/theme.css` kompiluje się w Tailwind CSS v4.

## Publikacja

Obie strony są statyczne. Projekt działa na dowolnym hostingu z Node.js (`npm run build`, `npm run start`). Żeby dostać sam folder z plikami HTML, dodaj w `next.config.ts` opcję `output: "export"`; wynik trafi do `out/`.

## Stan na grudzień 2026

Formaty instrukcji dla agentów zmieniają się szybko. Szablony odpowiadają dokumentacji narzędzi i specyfikacji `DESIGN.md` z grudnia 2026; datę pokazuje stopka (`lib/config.ts`).
