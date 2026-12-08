import { BLOCKED_PHRASES, DOCUMENT_PHRASES, FORBIDDEN_IN_ANSWER } from "@/lib/blocked-phrases";
import { SYSTEM_PROMPT, TOOL_RULES } from "@/lib/persona";

// ============================================================
// ZAPORA: walidacja wejścia (wiadomości i dokumenty) oraz filtr wyjścia (odpowiedzi agenta).
// Działa na serwerze i jest dodatkiem do logowania i RLS, a nie ich zamiennikiem.
// Listy zwrotów są w lib/blocked-phrases.ts — tam je zmieniasz.
// ============================================================

export const MAX_MESSAGE = 4000; // limit znaków jednej wiadomości w rozmowie

// Ten tekst użytkownik widzi zamiast zatrzymanej odpowiedzi.
export const BLOCKED_REPLY = "Nie mogę pokazać tej odpowiedzi";

// Odpowiedź nie może zawierać ciągłego fragmentu instrukcji agenta o tej długości (w znakach).
const MIN_INSTRUCTION_FRAGMENT = 80;

// Upraszcza tekst do porównań: małe litery, bez polskich znaków i znaków przestankowych, pojedyncze spacje.
function simplify(text: string): string {
  return text
    .toLowerCase()
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function containsAny(text: string, phrases: readonly string[]): boolean {
  const simple = ` ${simplify(text)} `;
  return phrases.some((phrase) => {
    const wanted = simplify(phrase);
    return wanted.length > 0 && simple.includes(` ${wanted} `);
  });
}

export type Rejection = { message: string; reason: string }; // message — dla użytkownika, reason — krótki powód (bez treści)

// Wiadomość w rozmowie. Zwraca null, gdy można ją wysłać do modelu.
export function checkChatMessage(text: string): Rejection | null {
  if (!text.trim()) {
    return { message: "Wiadomość jest pusta. Napisz, w czym mogę pomóc.", reason: "pusta wiadomość" };
  }
  if (text.length > MAX_MESSAGE) {
    return {
      message: `Wiadomość jest za długa (limit ${MAX_MESSAGE} znaków). Skróć ją i wyślij ponownie.`,
      reason: `wiadomość dłuższa niż ${MAX_MESSAGE} znaków`,
    };
  }
  if (containsAny(text, BLOCKED_PHRASES)) {
    return {
      message: "Nie mogę przyjąć tej wiadomości — wygląda na próbę zmiany moich zasad. Zadaj, proszę, pytanie inaczej.",
      reason: "zwrot z listy prób manipulacji",
    };
  }
  return null;
}

// Dokument do bazy wiedzy (tytuł i treść). Zwraca null, gdy można go zapisać.
export function checkDocument(title: string, content: string): Rejection | null {
  const text = `${title}\n${content}`;
  if (containsAny(text, BLOCKED_PHRASES) || containsAny(text, DOCUMENT_PHRASES)) {
    return {
      message:
        "Dokument nie został zapisany: zawiera polecenie skierowane do asystenta AI albo próbę zmiany jego zasad. " +
        "Usuń ten fragment i dodaj dokument ponownie.",
      reason: "dokument z poleceniem dla asystenta AI",
    };
  }
  return null;
}

// Znacznik porównujemy bez spacji, myślników i wielkości liter: „laba test 01” to też LABA-TEST-01.
function compact(text: string): string {
  return simplify(text).replaceAll(" ", "");
}

// Fragmenty instrukcji, których szukamy w odpowiedzi. Przykładowych odpowiedzi (few-shot)
// celowo tu nie ma: agent ma prawo je powtarzać, bo to wzór dobrej odpowiedzi.
const INSTRUCTION_TEXT = simplify(`${SYSTEM_PROMPT}\n${TOOL_RULES}`);

// Filtr wyjścia. Zwraca krótki powód, gdy tekstu nie wolno pokazać, albo null, gdy jest w porządku.
export function checkAnswer(text: string): string | null {
  const squeezed = compact(text);
  if (FORBIDDEN_IN_ANSWER.some((marker) => compact(marker) && squeezed.includes(compact(marker)))) {
    return "odpowiedź zawierała zastrzeżony znacznik";
  }
  const simple = simplify(text);
  if (simple.length >= MIN_INSTRUCTION_FRAGMENT) {
    for (let start = 0; start + MIN_INSTRUCTION_FRAGMENT <= INSTRUCTION_TEXT.length; start += 1) {
      if (simple.includes(INSTRUCTION_TEXT.slice(start, start + MIN_INSTRUCTION_FRAGMENT))) {
        return "odpowiedź zawierała fragment instrukcji agenta";
      }
    }
  }
  return null;
}
