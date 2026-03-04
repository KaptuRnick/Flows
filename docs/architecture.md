# Architektura Systemu (Source of Truth)

## 1. Zasady Strukturalne
Aplikacja zbudowana jest w oparciu o rygorystyczny podział granularny. Każdy plik musi przynależeć do jednej z poniższych warstw:

### app
Główne punkty wejścia, konfiguracja globalna i routing.
- `src/main.tsx`: Punkt wejścia React.
- `src/App.tsx`: Główny kontener aplikacji i routing.
- `src/index.css`: Style globalne.

### domain
Logika biznesowa, definicje typów i statyczne dane domenowe.
- `src/store.tsx`: Zarządzanie stanem globalnym (Zustand/Context).
- `src/types/`: Definicje interfejsów TypeScript.
- `src/data/`: Dane początkowe i przykłady procesów (JSON).

### screen
Pełnoekranowe widoki, które składają kontenery w funkcjonalne strony.
- `src/components/FlowsView.tsx`: Ekran wyboru procesów.
- `src/components/TodoRunner.tsx`: Ekran aktywnego wykonywania procesu.
- `src/components/TodosView.tsx`: Ekran przeglądu zadań i statystyk.
- `src/components/FlowEditor.tsx`: Ekran edytora graficznego.

### container
Złożone układy logiczne (odpowiednik Organisms). Zarządzają wieloma komponentami i często posiadają własny stan lokalny lub dostęp do kontekstu.
- `src/components/organisms/`: Globalne komponenty (np. `AppHeader`, `SettingsModal`).
- `src/components/FlowEditor/organisms/`: Główne moduły edytora (np. `StepList`, `SVGCanvas`).
- `src/components/GlobalHeader.tsx`: Nagłówek systemowy.

### component
Samodzielne jednostki funkcjonalne (odpowiednik Molecules). Przyjmują propsy i emitują zdarzenia.
- `src/components/molecules/`: Podstawowe grupy UI.
- `src/components/flows/`: Komponenty specyficzne dla list procesów (np. `CategoryTile`).
- `src/components/todos/`: Komponenty specyficzne dla listy zadań.
- `src/components/share/`: Komponenty modułu udostępniania.
- `src/components/FlowEditor/molecules/`: Elementy składowe kroków edytora.

### atom
Najmniejsze, niepodzielne elementy UI.
- `src/components/atoms/`: Przyciski, ikony, proste teksty.
- `src/components/FlowEditor/atoms/`: Specyficzne kontrolki edytora (np. `ConnectionHandle`).
- `src/components/AutoResizeTextarea.tsx`: Wyspecjalizowany input.

### service
Logika czysto funkcyjna, integracje zewnętrzne, serwisy danych.
- `src/services/`: Logika zapisu, konwersji, analityki.
- `src/hooks/`: Reużywalne hooki (np. `useShare.ts`).
- `src/lib/`: Narzędzia pomocnicze (np. `utils.ts`).

## 2. Mapowanie Plików (Stan Obecny)
Wszystkie pliki w `src/` muszą być przypisane do powyższych kategorii. Pliki naruszające zasadę 1 plik = 1 funkcja/komponent będą sukcesywnie rozbijane.
