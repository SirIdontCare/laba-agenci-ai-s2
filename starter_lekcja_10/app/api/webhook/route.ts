import { forbiddenForAutomation, hasValidSecret } from "@/lib/automation";
import { BriefingError } from "@/lib/briefings";
import { reactToEvent, webhookEventSchema } from "@/lib/webhook";

export const maxDuration = 60;

// Webhook: inny system zgłasza zdarzenie, agent zapisuje reakcję w tabeli briefings.
// Endpoint dla automatu: zamiast logowania sprawdza sekret WEBHOOK_SECRET.
export async function POST(request: Request) {
  if (!hasValidSecret(request, "WEBHOOK_SECRET")) return forbiddenForAutomation();

  const body = await request.json().catch(() => null);
  const parsed = webhookEventSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Zły kształt danych. Wymagane pola: event_id (tekst), type (tekst), data (obiekt)." },
      { status: 400 },
    );
  }

  try {
    const briefing = await reactToEvent(parsed.data);
    return Response.json({ ok: true, briefing });
  } catch (error) {
    if (error instanceof BriefingError) return Response.json({ error: error.message }, { status: 500 });
    console.error("Reakcja na zdarzenie się nie udała:", error);
    return Response.json({ error: "Reakcja się nie udała. Spróbuj ponownie za chwilę." }, { status: 502 });
  }
}
