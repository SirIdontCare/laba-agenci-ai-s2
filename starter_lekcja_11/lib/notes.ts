import type { Auth } from "@/lib/supabase-server";

// ============================================================
// NOTATKI UŻYTKOWNIKA — tabela notes w Supabase (id, created_at, user_id, content).
// Każda notatka należy do jednego konta. Funkcje dostają „auth” z getAuth():
// czytamy i zapisujemy klientem zalogowanej osoby (auth.db), więc bazy pilnuje RLS
// („tylko własne wiersze”). Kolumnę user_id wypełnia sama baza (domyślnie auth.uid()) —
// nie podaje jej ani przeglądarka, ani model. Nigdy nie używaj tu klucza secret.
// ============================================================

export const MAX_NOTE = 500; // limit znaków jednej notatki
const MAX_NOTES_SHOWN = 100; // tyle najnowszych notatek oddajemy agentowi

export type Note = { tresc: string; zapisano: string };

function when(iso: string): string {
  return new Date(iso).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "short", timeStyle: "medium" });
}

// Dodaje notatkę zalogowanej osoby.
export async function addNote(auth: Auth, content: string): Promise<void> {
  const { error } = await auth.db.from("notes").insert({ content });
  if (error) throw new Error(error.message);
}

// Notatki zalogowanej osoby, od najstarszej. Nie filtrujemy po user_id w kodzie —
// RLS oddaje tylko własne wiersze.
export async function listNotes(auth: Auth): Promise<Note[]> {
  const { data, error } = await auth.db
    .from("notes")
    .select("content, created_at")
    .order("id", { ascending: false })
    .limit(MAX_NOTES_SHOWN);
  if (error) throw new Error(error.message);
  return (data ?? [])
    .map((row) => ({ tresc: String(row.content), zapisano: when(String(row.created_at)) }))
    .reverse();
}
