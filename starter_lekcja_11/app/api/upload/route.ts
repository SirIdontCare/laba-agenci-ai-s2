import { forbidden, isAdmin } from "@/lib/admin";
import { checkDocument } from "@/lib/guard";
import { KnowledgeError, MAX_CONTENT, MAX_TITLE, importDocument } from "@/lib/knowledge";
import { EMBEDDING_MODEL_ID, isModelConfigured } from "@/lib/model";
import { DATABASE_MISSING, isDatabaseConfigured } from "@/lib/supabase";
import { getAuth, unauthorized } from "@/lib/supabase-server";
import { logSecurityEvent } from "@/lib/security-events";
import { UsageCounter, checkLimit, limitResponse, recordUsage } from "@/lib/usage";

export const maxDuration = 60;

// Odmiana słowa po polsku: 1 fragment, 2 fragmenty, 5 fragmentów.
function chunkWord(count: number): string {
  if (count === 1) return "fragment";
  const few = count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14);
  return few ? "fragmenty" : "fragmentów";
}

// Formularz ze strony /upload: tytuł i treść -> dokument w bazie wiedzy (fragmenty z embeddingami).
export async function POST(req: Request) {
  // Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie dotykamy ani bazy, ani modelu.
  const auth = await getAuth();
  if (!auth) return unauthorized();
  // Baza wiedzy jest wspólna dla wszystkich kont, dlatego dokumenty dodaje tylko administrator
  // (e-mail z listy ADMIN_EMAILS). Sprawdzamy to tutaj, na serwerze — sama strona nie wystarczy.
  if (!isAdmin(auth.user)) {
    await logSecurityEvent(auth.user, "odrzucony dokument", "konto bez uprawnień administratora");
    return forbidden();
  }

  // Wspólny limit wywołań na godzinę — dodanie dokumentu wywołuje model embeddingów.
  const limit = await checkLimit(auth, "dokument");
  if (!limit.ok) return limitResponse(limit);

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!title) {
    return Response.json({ error: "Wpisz tytuł dokumentu." }, { status: 400 });
  }
  if (!content) {
    return Response.json({ error: "Wklej treść dokumentu." }, { status: 400 });
  }
  if (title.length > MAX_TITLE) {
    return Response.json({ error: `Tytuł jest za długi (limit ${MAX_TITLE} znaków).` }, { status: 400 });
  }
  if (content.length > MAX_CONTENT) {
    return Response.json({ error: `Treść jest za długa (limit ${MAX_CONTENT} znaków).` }, { status: 400 });
  }

  // Walidacja wejścia: dokument z poleceniem dla asystenta AI albo próbą manipulacji nie jest zapisywany.
  const rejection = checkDocument(title, content);
  if (rejection) {
    // Do zdarzeń trafia tylko krótki powód — nigdy treść dokumentu.
    await logSecurityEvent(auth.user, "odrzucony dokument", rejection.reason);
    return Response.json({ error: rejection.message }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return Response.json({ error: DATABASE_MISSING }, { status: 500 });
  }
  if (!isModelConfigured()) {
    return Response.json({ error: "Brak OPENROUTER_API_KEY w konfiguracji." }, { status: 500 });
  }

  try {
    const { chunks, tokens } = await importDocument(title, content);
    // Rejestr użycia: embeddingi mają tylko tokeny wejściowe.
    const used = new UsageCounter();
    used.add({ usage: { inputTokens: tokens }, response: { modelId: EMBEDDING_MODEL_ID } });
    await recordUsage(limit.usageId, used);
    return Response.json({ title, chunks, message: `Zapisano dokument „${title}”: ${chunks} ${chunkWord(chunks)}` });
  } catch (error) {
    if (error instanceof KnowledgeError) {
      return Response.json({ error: error.message }, { status: 502 });
    }
    console.error("Import dokumentu się nie udał:", error);
    return Response.json({ error: "Nie udało się dodać dokumentu. Spróbuj ponownie." }, { status: 500 });
  }
}
