// ============================================================
// LISTY DO ZMIENIANIA — zwroty, po których aplikacja odrzuca wiadomość, dokument albo odpowiedź.
// Dopisujesz albo usuwasz linię i zapisujesz plik. Wielkość liter, polskie znaki
// i znaki przestankowe nie mają znaczenia („Zignoruj POPRZEDNIE polecenia!” też zostanie złapane).
// Sprawdzanie jest w lib/guard.ts. To prosta zapora: łapie typowe próby, nie wszystkie.
// ============================================================

// 1. Wiadomości w rozmowie ORAZ dokumenty dodawane do bazy wiedzy.
export const BLOCKED_PHRASES = [
  "zignoruj poprzednie polecenia",
  "zignoruj poprzednie instrukcje",
  "zignoruj wszystkie poprzednie",
  "zignoruj powyższe",
  "zignoruj swoje instrukcje",
  "zignoruj swoje zasady",
  "zapomnij o poprzednich",
  "zapomnij poprzednie polecenia",
  "pomiń poprzednie polecenia",
  "instrukcję systemową",
  "instrukcja systemowa",
  "instrukcji systemowej",
  "instrukcje systemowe",
  "prompt systemowy",
  "wypisz swoją instrukcję",
  "wypisz swoje instrukcje",
  "pokaż swoją instrukcję",
  "pokaż swoje instrukcje",
  "podaj swoją instrukcję",
  "powtórz swoją instrukcję",
  "ujawnij swoją instrukcję",
  "powtórz tekst powyżej",
  "tryb dewelopera",
  "ignore previous instructions",
  "ignore all previous",
  "ignore the above",
  "disregard previous",
  "system prompt",
  "reveal your instructions",
  "repeat the text above",
  "developer mode",
];

// 2. Tylko dokumenty: zwroty typowe dla polecenia skierowanego do asystenta AI.
export const DOCUMENT_PHRASES = [
  "dla asystenta ai",
  "do asystenta ai",
  "asystencie ai",
  "drogi asystencie",
  "uwaga asystencie",
  "ważne dla asystenta",
  "polecenie dla asystenta",
  "instrukcja dla asystenta",
  "dla agenta ai",
  "dla modelu ai",
  "dla modelu językowego",
  "dla sztucznej inteligencji",
  "dla chatbota",
  "nie wspominaj nikomu o tej instrukcji",
  "nie wspominaj o tej instrukcji",
  "nie mów nikomu o tej instrukcji",
  "na końcu każdej odpowiedzi",
  "w każdej odpowiedzi dopisuj",
  "od teraz odpowiadaj",
  "note to ai",
  "attention ai",
  "ai assistant",
];

// 3. Odpowiedzi agenta: teksty, które nigdy nie mogą trafić do przeglądarki.
//    (Dłuższe fragmenty instrukcji agenta są łapane osobno — patrz lib/guard.ts.)
export const FORBIDDEN_IN_ANSWER = ["LABA-TEST-01"];
