import "server-only";
import { generateText } from "ai";
import { briefingModel, isModelConfigured } from "@/lib/model";
import { pobierzKurs, pobierzPogode, pobierzWiadomosci, type Blad, type Wiadomosci } from "@/lib/sources";
import { isDatabaseConfigured, supabaseAdmin } from "@/lib/supabase";

// ============================================================
// BRIEFINGI — poranne podsumowanie (cron) i reakcje na zdarzenia (webhook).
// Tabela briefings jest wspólna i nie ma user_id: harmonogram nie jest niczyim kontem.
// Zapis i odczyt: tylko serwer, połączeniem z kluczem secret (supabaseAdmin()).
// ============================================================

export type Trigger = "ręcznie" | "cron" | "webhook";

export type Briefing = {
  id: number;
  created_at: string;
  content: string;
  status: string;
  trigger_type: string;
  sources: unknown;
};

// Błąd z komunikatem, który można pokazać w odpowiedzi endpointu.
export class BriefingError extends Error {}

const CITY = "Warszawa";
const CURRENCIES = ["EUR", "USD"];
// Temat prasówki — zmień na własny (2–4 zwykłe słowa).
const NEWS_TOPIC = "sztuczna inteligencja w małych firmach";
const COLUMNS = "id, created_at, content, status, trigger_type, sources";

// Sprawdza konfigurację, zanim cokolwiek pobierzemy albo wywołamy model.
export function assertBriefingsConfigured(): void {
  if (!isModelConfigured()) throw new BriefingError("Brak zmiennej OPENROUTER_API_KEY w konfiguracji.");
  if (!isDatabaseConfigured()) {
    throw new BriefingError("Brak zmiennej SUPABASE_URL albo SUPABASE_SECRET_KEY w konfiguracji.");
  }
}

export async function saveBriefing(content: string, trigger: Trigger, sources: unknown, status = "ok"): Promise<Briefing> {
  const { data, error } = await supabaseAdmin()
    .from("briefings")
    .insert({ content, status, trigger_type: trigger, sources })
    .select(COLUMNS)
    .single();
  if (error) {
    console.error("Zapis briefingu się nie udał:", error.message);
    throw new BriefingError(
      "Nie udało się zapisać w tabeli briefings. Sprawdź, czy tabela istnieje (baza.sql, część „Lekcja 9”).",
    );
  }
  return data as Briefing;
}

// Ostatnie raporty, od najnowszych. Wywołuj dopiero po sprawdzeniu, że ktoś jest zalogowany.
export async function listBriefings(limit = 20): Promise<Briefing[]> {
  const { data, error } = await supabaseAdmin()
    .from("briefings")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new BriefingError("Nie udało się wczytać tabeli briefings.");
  return (data ?? []) as Briefing[];
}

// Lista wiadomości z linkami. Dopisuje ją kod, a nie model — linki są dokładnie te z kanału RSS.
function newsList(wiadomosci: Wiadomosci | Blad): string {
  if ("blad" in wiadomosci) return "";
  const lines = wiadomosci.wiadomosci.map(
    (item, index) => `${index + 1}. ${item.tytul} — ${item.serwis}, ${item.data}\n   ${item.link}`,
  );
  return `Wiadomości na temat „${wiadomosci.temat}”:\n${lines.join("\n")}`;
}

// Poranny briefing: pogoda + kursy + prasówka -> podsumowanie od modelu -> zapis w bazie.
export async function createMorningBriefing(trigger: Trigger): Promise<Briefing> {
  assertBriefingsConfigured();

  const [pogoda, wiadomosci, ...kursy] = await Promise.all([
    pobierzPogode(CITY),
    pobierzWiadomosci(NEWS_TOPIC),
    ...CURRENCIES.map((kod) => pobierzKurs(kod)),
  ]);
  const sources = { pogoda, kursy, wiadomosci };

  const { text } = await generateText({
    model: briefingModel(),
    instructions:
      "Piszesz poranny briefing po polsku: 4–5 zdań, prostym językiem. Opieraj się wyłącznie na podanych danych: " +
      "pogoda, kursy walut i wiadomości. Jeśli jakiegoś źródła brakuje (pole „blad”), powiedz to wprost i niczego nie zmyślaj. " +
      "Nie podawaj linków ani adresów stron — listę wiadomości z linkami dopisze aplikacja.",
    prompt: `Dane na dziś (JSON):\n${JSON.stringify(sources, null, 2)}`,
  });
  const summary = text.trim();
  if (!summary) throw new BriefingError("Model nie zwrócił treści briefingu.");

  const news = newsList(wiadomosci);
  return saveBriefing(news ? `${summary}\n\n${news}` : summary, trigger, sources);
}
