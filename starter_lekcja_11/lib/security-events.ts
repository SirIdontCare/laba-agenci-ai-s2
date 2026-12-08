import "server-only";
import { isDatabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import type { AppUser } from "@/lib/supabase-server";

// ============================================================
// ZDARZENIA BEZPIECZEŃSTWA — każda blokada trafia do tabeli security_events
// (id, created_at, user_id, user_email, kind, reason).
// Tabela ma RLS bez polityk: zapis i odczyt tylko kluczem secret (supabaseAdmin()), zawsze po getAuth().
// Zapisujemy RODZAJ i krótki POWÓD. Nigdy treść rozmowy, odrzuconej wiadomości ani dokumentu.
// ============================================================

export type SecurityEventKind =
  | "odrzucone wejście"
  | "odrzucony dokument"
  | "zatrzymana odpowiedź"
  | "limit godzinowy"
  | "limit dzienny";

export const LIMIT_KINDS: SecurityEventKind[] = ["limit godzinowy", "limit dzienny"];

export type SecurityEvent = {
  id: number;
  created_at: string;
  user_id: string | null;
  user_email: string | null;
  kind: string;
  reason: string;
};

const COLUMNS = "id, created_at, user_id, user_email, kind, reason";

// Zapisuje blokadę. Błąd zapisu nie może zepsuć odpowiedzi dla użytkownika — trafia tylko do logów serwera.
// „reason” to krótki, stały opis (np. „zwrot z listy prób manipulacji”) — bez cytowania tego, co ktoś napisał.
export async function logSecurityEvent(user: AppUser, kind: SecurityEventKind, reason: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const { error } = await supabaseAdmin()
      .from("security_events")
      .insert({ user_id: user.id, user_email: user.email || null, kind, reason: reason.slice(0, 200) });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Nie udało się zapisać zdarzenia bezpieczeństwa:", error instanceof Error ? error.message : error);
  }
}

// Ostatnie zdarzenia, od najnowszych. Wywołuj dopiero po sprawdzeniu, że to administrator.
export async function listSecurityEvents(limit = 50): Promise<SecurityEvent[]> {
  const { data, error } = await supabaseAdmin()
    .from("security_events")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as SecurityEvent[];
}

// Przekroczenia limitów od podanej chwili (np. od dzisiejszej północy). Tylko dla administratora.
export async function listLimitEventsSince(since: Date): Promise<SecurityEvent[]> {
  const { data, error } = await supabaseAdmin()
    .from("security_events")
    .select(COLUMNS)
    .in("kind", LIMIT_KINDS)
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return (data ?? []) as SecurityEvent[];
}
