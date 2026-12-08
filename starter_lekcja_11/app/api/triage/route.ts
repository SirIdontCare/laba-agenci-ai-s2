import { Output, generateText } from "ai";
import { chatModel, isModelConfigured } from "@/lib/model";
import { getAuth, unauthorized } from "@/lib/supabase-server";
import {
  MAX_MAILS,
  MAX_MAIL_LENGTH,
  MAX_TRIAGE_TEXT,
  TRIAGE_INSTRUCTIONS,
  splitMails,
  triageSchema,
  type TriageCard,
} from "@/lib/triage";
import { UsageCounter, checkLimit, limitResponse, recordUsage } from "@/lib/usage";

export const maxDuration = 60;

// Strona /email-triage: wklejone maile -> karty z kategorią, priorytetem i szkicem odpowiedzi.
// Endpoint niczego nie zapisuje w bazie i niczego nie wysyła.
export async function POST(req: Request) {
  // Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie dotykamy modelu.
  const auth = await getAuth();
  if (!auth) return unauthorized();

  if (!isModelConfigured()) {
    return Response.json({ error: "Brak OPENROUTER_API_KEY w konfiguracji." }, { status: 500 });
  }

  // Wspólny limit wywołań na godzinę — zaraz po logowaniu, przed modelem.
  const limit = await checkLimit(auth, "triage");
  if (!limit.ok) return limitResponse(limit);

  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return Response.json({ error: "Wklej przynajmniej jeden mail." }, { status: 400 });
  }
  if (text.length > MAX_TRIAGE_TEXT) {
    return Response.json({ error: `Tekst jest za długi (limit ${MAX_TRIAGE_TEXT} znaków).` }, { status: 400 });
  }

  // Podział na maile robi serwer — granicą jest linia z samymi trzema myślnikami (---).
  const mails = splitMails(text);
  if (mails.length === 0) {
    return Response.json({ error: "Wklej przynajmniej jeden mail." }, { status: 400 });
  }
  if (mails.length > MAX_MAILS) {
    return Response.json(
      { error: `Za dużo maili naraz: ${mails.length}. Wklej najwyżej ${MAX_MAILS}.` },
      { status: 400 },
    );
  }

  // Każdy mail to osobne wywołanie modelu. Wszystkie ruszają naraz, a wyniki wracają
  // w tej samej kolejności co maile. Błąd jednego maila nie psuje pozostałych.
  // Zużycie tokenów ze wszystkich maili trafia do jednego wiersza rejestru.
  const used = new UsageCounter();
  const cards = await Promise.all(mails.map((mail) => sortMail(mail, used)));
  await recordUsage(limit.usageId, used);
  return Response.json({ mails: cards });
}

async function sortMail(mail: string, used: UsageCounter): Promise<TriageCard> {
  if (mail.length > MAX_MAIL_LENGTH) {
    return { ok: false, error: `Ten mail jest za długi (limit ${MAX_MAIL_LENGTH} znaków). Skróć go i spróbuj ponownie.` };
  }

  try {
    // Model ma zwrócić dane dokładnie w kształcie triageSchema.
    const result = await generateText({
      model: chatModel(),
      instructions: TRIAGE_INSTRUCTIONS,
      prompt: mail,
      output: Output.object({ schema: triageSchema }),
    });
    used.add(result);
    const { output } = result;

    // Sprawdzamy wynik jeszcze raz po stronie serwera — modelowi nie ufamy na słowo.
    const checked = triageSchema.safeParse(output);
    if (!checked.success) {
      return { ok: false, error: "Model zwrócił dane w złym formacie. Kliknij „Posortuj” jeszcze raz." };
    }
    return { ok: true, ...checked.data };
  } catch (error) {
    console.error("Triage maila się nie udał:", error);
    return { ok: false, error: "Nie udało się przetworzyć tego maila. Kliknij „Posortuj” jeszcze raz." };
  }
}
