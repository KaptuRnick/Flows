# Roadmap Projektu

## Stan Obecny
- [x] Podstawowa architektura Atomic Design.
- [x] Zaawansowany FlowEditor z obsługą grafów.
- [x] System wykonywania procesów (TodoRunner).
- [x] Statyczne dane procesów (JSON).
- [x] Podstawowy moduł Share.
- [x] System feedbacku.

## Kroki do wykonania

### Faza 1: Systematyzacja i Refaktoryzacja (PRIORYTET)
- [ ] Przegląd plików pod kątem limitu 100 linii (rozbicie dużych screenów).
- [ ] Pełne mapowanie typów TypeScript w całej aplikacji.
- [ ] Standaryzacja nazewnictwa plików zgodnie z `docs/architecture.md`.

### Faza 2: Integracja z Firebase
- [ ] Konfiguracja Firebase SDK.
- [ ] Implementacja Authentication (Google/Email).
- [ ] Przeniesienie przechowywania procesów (Flows) z `localStorage`/JSON do Firestore.
- [ ] Synchronizacja postępów użytkownika (Analytics) w czasie rzeczywistym.

### Faza 3: Rozszerzenie Funkcjonalności
- [ ] System uprawnień w module Share (edycja vs podgląd).
- [ ] Wersjonowanie procesów (Flow versioning).
- [ ] Możliwość dodawania zdjęć/mediów do kroków procesu.
- [ ] Powiadomienia push o przypomnieniach (jeśli proces ma daty).

### Faza 4: Optymalizacja i UX
- [ ] Tryb Offline (Service Workers).
- [ ] PWA (Progressive Web App).
- [ ] Optymalizacja renderowania dużych grafów w edytorze.
