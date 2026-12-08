import { connection } from "next/server";
import { forbiddenForAutomation, hasValidSecret } from "@/lib/automation";
import { BriefingError, createMorningBriefing } from "@/lib/briefings";

export const maxDuration = 60;

// Poranny briefing. Endpoint dla automatu: zamiast logowania sprawdza sekret CRON_SECRET.
export async function GET(request: Request) {
  // connection() = wykonuj przy każdym wywołaniu, nigdy podczas budowania ani z pamięci podręcznej.
  await connection();
  if (!hasValidSecret(request, "CRON_SECRET")) return forbiddenForAutomation();

  try {
    // Vercel Cron dodaje nagłówek x-vercel-cron-schedule. Sprawdzamy go dopiero po sekrecie.
    const trigger = request.headers.has("x-vercel-cron-schedule") ? "cron" : "ręcznie";
    const briefing = await createMorningBriefing(trigger);
    return Response.json({ ok: true, briefing });
  } catch (error) {
    if (error instanceof BriefingError) return Response.json({ error: error.message }, { status: 500 });
    console.error("Poranny briefing się nie udał:", error);
    return Response.json({ error: "Briefing się nie udał. Spróbuj ponownie za chwilę." }, { status: 502 });
  }
}
