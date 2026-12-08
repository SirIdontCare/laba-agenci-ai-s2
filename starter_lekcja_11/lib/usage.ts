import "server-only";
import { logSecurityEvent } from "@/lib/security-events";
import { isDatabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import type { Auth } from "@/lib/supabase-server";

// ============================================================
// REJESTR UŻYCIA I DWA LIMITY — wspólne dla wszystkich miejsc, w których zalogowana osoba
// wywołuje model albo płatną usługę (rozmowa, analiza, misje, triage, obraz, dokumenty, dashboard).
// Tabela api_usage: jedno przyjęte wywołanie = jeden wiersz; po zakończeniu wywołania
// dopisujemy do niego model i tokeny (liczby z AI SDK — niczego nie szacujemy).
//   1. Limit godzinowy: liczba wierszy tej osoby z ostatnich 60 minut (RATE_LIMIT_PER_HOUR, domyślnie 50).
//   2. Limit dzienny: suma tokenów tej osoby od północy czasu polskiego (DAILY_TOKEN_LIMIT, domyślnie 10000).
// Oba sprawdza jedna funkcja: checkLimit(). Limity działają niezależnie od siebie.
// Tabela ma RLS bez polityk, więc czytamy ją i zapisujemy kluczem secret (supabaseAdmin()) —
// zawsze dopiero po getAuth(), a user_id bierzemy z sesji, nigdy z przeglądarki ani od modelu.
// Endpointów dla automatu (cron, webhook) limity nie dotyczą — chroni je sekret.
// ============================================================

const WINDOW_MS = 60 * 60 * 1000; // okno limitu godzinowego: ostatnie 60 minut
const DEFAULT_PER_HOUR = 50;
const DEFAULT_TOKENS_PER_DAY = 10_000;
const TIME_ZONE = "Europe/Warsaw";

function positiveInteger(value: string | undefined, fallback: number): number {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

// Próg ze zmiennej RATE_LIMIT_PER_HOUR; gdy jej nie ma (albo nie jest liczbą dodatnią) — 50.
export function hourlyLimit(): number {
  return positiveInteger(process.env.RATE_LIMIT_PER_HOUR, DEFAULT_PER_HOUR);
}

// Próg ze zmiennej DAILY_TOKEN_LIMIT; gdy jej nie ma (albo nie jest liczbą dodatnią) — 10000.
export function dailyTokenLimit(): number {
  return positiveInteger(process.env.DAILY_TOKEN_LIMIT, DEFAULT_TOKENS_PER_DAY);
}

// ---------- Dzień według czasu polskiego ----------

// O ile milisekund zegar w Polsce wyprzedza UTC w podanej chwili (zimą 1 h, latem 2 h).
function warsawOffsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

// Północ czasu polskiego dla dnia przesuniętego o „addDays” względem dnia, w którym wypada „now”.
function warsawMidnight(now: Date, addDays: number): Date {
  const local = new Date(now.getTime() + warsawOffsetMs(now)); // polski zegar zapisany „jak UTC”
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + addDays);
  // Przesunięcie liczymy dla samej północy — w dniu zmiany czasu różni się od bieżącego.
  const guess = new Date(midnight - warsawOffsetMs(now));
  return new Date(midnight - warsawOffsetMs(guess));
}

// Początek bieżącego dnia (północ w Polsce) i chwila, w której zacznie się następny.
export function warsawDay(now = new Date()): { start: Date; end: Date } {
  return { start: warsawMidnight(now, 0), end: warsawMidnight(now, 1) };
}

// ---------- Sprawdzenie limitów ----------

export type LimitCheck =
  | { ok: true; usageId: number | null } // usageId — wiersz rejestru, do którego dopiszemy tokeny
  | { ok: false; status: 429 | 503; message: string; retryAfterSeconds?: number };

// 1 minutę, 2 minuty, 5 minut.
function minutesText(count: number): string {
  if (count === 1) return "1 minutę";
  const few = count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14);
  return `${count} ${few ? "minuty" : "minut"}`;
}

function untilText(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} godz. ${minutes % 60} min` : `${minutes} min`;
}

// Sprawdza oba limity i — gdy jest miejsce — dopisuje wiersz do rejestru.
// Wywołuj zaraz po getAuth(), zanim cokolwiek trafi do modelu. „endpoint” to krótka nazwa miejsca.
export async function checkLimit(auth: Auth, endpoint: string): Promise<LimitCheck> {
  const unavailable: LimitCheck = {
    ok: false,
    status: 503,
    message:
      "Nie udało się sprawdzić limitu użycia, więc na wszelki wypadek nie wywołuję modelu. " +
      "Sprawdź SUPABASE_URL i SUPABASE_SECRET_KEY oraz tabelę api_usage w Supabase.",
  };
  if (!isDatabaseConfigured()) return unavailable;

  const perHour = hourlyLimit();
  const perDay = dailyTokenLimit();
  const now = Date.now();
  const hourAgo = now - WINDOW_MS;
  const day = warsawDay(new Date(now));

  try {
    // Jedno zapytanie na oba limity: wiersze tej osoby od początku dnia albo z ostatniej godziny
    // (tuż po północy ostatnia godzina sięga wczorajszego dnia), od najnowszych.
    const since = Math.min(hourAgo, day.start.getTime());
    const rows = await supabaseAdmin()
      .from("api_usage")
      .select("created_at, input_tokens, output_tokens")
      .eq("user_id", auth.user.id)
      .gte("created_at", new Date(since).toISOString())
      .order("created_at", { ascending: false })
      .limit(1000);
    if (rows.error) throw new Error(rows.error.message);

    // Limit dzienny: tokeny zużyte od północy czasu polskiego. Wczorajsze wiersze się nie liczą.
    let tokensToday = 0;
    const lastHour: number[] = [];
    for (const row of rows.data) {
      const created = Date.parse(String(row.created_at));
      if (created >= day.start.getTime()) tokensToday += (row.input_tokens ?? 0) + (row.output_tokens ?? 0);
      if (created >= hourAgo) lastHour.push(created);
    }
    if (tokensToday >= perDay) {
      const waitMs = day.end.getTime() - now;
      await logSecurityEvent(auth.user, "limit dzienny", `zużyto ${tokensToday} z ${perDay} tokenów (${endpoint})`);
      return {
        ok: false,
        status: 429,
        retryAfterSeconds: Math.ceil(waitMs / 1000),
        message:
          `Dzienny limit ${perDay} tokenów został wyczerpany. ` +
          `Odnowi się o północy czasu polskiego — za ${untilText(waitMs)}.`,
      };
    }

    // Limit godzinowy: liczba wywołań z ostatnich 60 minut.
    if (lastHour.length >= perHour) {
      // Miejsce zwolni się, gdy najstarsze z ostatnich „perHour” wywołań skończy 60 minut.
      const oldest = lastHour[perHour - 1];
      const waitMs = Math.max(oldest + WINDOW_MS - now, 60_000);
      await logSecurityEvent(auth.user, "limit godzinowy", `ponad ${perHour} wywołań w godzinę (${endpoint})`);
      return {
        ok: false,
        status: 429,
        retryAfterSeconds: Math.ceil(waitMs / 1000),
        message: `Limit ${perHour} wywołań na godzinę został wyczerpany. Spróbuj ponownie za ${minutesText(Math.ceil(waitMs / 60_000))}.`,
      };
    }

    const saved = await supabaseAdmin()
      .from("api_usage")
      .insert({ user_id: auth.user.id, user_email: auth.user.email || null, endpoint })
      .select("id")
      .single();
    if (saved.error) throw new Error(saved.error.message);
    return { ok: true, usageId: saved.data.id as number };
  } catch (error) {
    console.error("Limit wywołań — błąd bazy:", error instanceof Error ? error.message : error);
    return unavailable;
  }
}

// Odpowiedź endpointu, gdy limit nie pozwala na wywołanie.
export function limitResponse(check: Extract<LimitCheck, { ok: false }>): Response {
  return Response.json(
    { error: check.message },
    {
      status: check.status,
      headers: check.retryAfterSeconds ? { "Retry-After": String(check.retryAfterSeconds) } : undefined,
    },
  );
}

// ---------- Tokeny po zakończeniu wywołania ----------

// To, co AI SDK zwraca po wywołaniu modelu: usage (inputTokens, outputTokens) i response.modelId.
type ModelCall = {
  usage?: { inputTokens?: number | undefined; outputTokens?: number | undefined };
  response?: { modelId?: string };
};

// Zbiera zużycie z jednego albo kilku wywołań modelu w ramach jednego wiersza rejestru
// (np. misja „Porównanie” to dwa wywołania, a triage — jedno na każdy mail).
export class UsageCounter {
  model: string | null = null;
  inputTokens = 0;
  outputTokens = 0;

  add(call: ModelCall): void {
    this.inputTokens += call.usage?.inputTokens ?? 0;
    this.outputTokens += call.usage?.outputTokens ?? 0;
    if (call.response?.modelId) this.model = call.response.modelId;
  }
}

// Dopisuje do wiersza rejestru nazwę modelu i tokeny. Wywołuj po zakończeniu wywołania modelu.
export async function recordUsage(usageId: number | null, used: UsageCounter): Promise<void> {
  if (usageId == null) return;
  try {
    const { error } = await supabaseAdmin()
      .from("api_usage")
      .update({ model: used.model, input_tokens: used.inputTokens, output_tokens: used.outputTokens })
      .eq("id", usageId);
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("Nie udało się zapisać zużycia tokenów:", error instanceof Error ? error.message : error);
  }
}

// ---------- Dane dla panelu /admin/security ----------

export type UserUsage = { userId: string; email: string; calls: number; inputTokens: number; outputTokens: number; tokens: number };

// Zużycie wszystkich osób od podanej chwili, od największego. Wywołuj dopiero po sprawdzeniu, że to administrator.
export async function usageSince(since: Date): Promise<UserUsage[]> {
  const { data, error } = await supabaseAdmin()
    .from("api_usage")
    .select("user_id, user_email, input_tokens, output_tokens")
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);

  const users = new Map<string, UserUsage>();
  for (const row of data ?? []) {
    const userId = String(row.user_id);
    const user = users.get(userId) ?? { userId, email: "", calls: 0, inputTokens: 0, outputTokens: 0, tokens: 0 };
    user.email ||= row.user_email ?? "";
    user.calls += 1;
    user.inputTokens += row.input_tokens ?? 0;
    user.outputTokens += row.output_tokens ?? 0;
    user.tokens = user.inputTokens + user.outputTokens;
    users.set(userId, user);
  }
  return [...users.values()].sort((a, b) => b.tokens - a.tokens || b.calls - a.calls);
}
