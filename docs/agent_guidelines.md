# Agent Guidelines (Wytyczne dla AI)

## Zasady ogólne
Jesteś agentem AI działającym w środowisku o wysokim rygorze strukturalnym. Twoim celem jest utrzymanie czystości architektury i zapobieganie "code driftingowi".

### 1. Granularność (Zasada 1:1)
- **1 plik = 1 funkcja/komponent**.
- Maksymalna długość pliku: **50-100 linii**.
- Jeśli komponent staje się zbyt złożony, wyekstrahuj jego logiczne części do `atoms` lub `molecules`.
- Unikaj tworzenia dużych obiektów konfiguracyjnych wewnątrz plików komponentów – przenoś je do `domain` lub plików stałych.

### 2. Standardy Techniczne
- **React & TypeScript**: Zawsze używaj ścisłego typowania. Unikaj `any`.
- **Tailwind CSS**: Używaj klas Tailwind do stylizacji. Unikaj CSS-in-JS.
- **Atomic Design**: Podążaj za strukturą `atom -> component (molecule) -> container (organism) -> screen`.
- **Firebase**: Dokumentacja i integracja z Firebase (Auth, Firestore) jest priorytetem dla funkcji backendowych.

### 3. Komunikacja i Zmiany
- Przed każdą istotną zmianą w logice biznesowej, sprawdź `docs/architecture.md`.
- Każda zmiana strukturalna musi zostać odnotowana w `changelog.json` (jeśli projekt go używa do śledzenia postępów).
- Jeśli zauważysz "monolit" (plik > 150 linii), Twoim pierwszym zadaniem jest jego refaktoryzacja, a nie dopisywanie nowej funkcjonalności.

### 4. Zapobieganie Halucynacjom
- Jeśli nie jesteś pewien lokalizacji pliku, użyj `list_files`.
- Nie zakładaj istnienia bibliotek, których nie ma w `package.json`.
- Zawsze czytaj definicje typów w `src/types/` przed implementacją nowych funkcji.
