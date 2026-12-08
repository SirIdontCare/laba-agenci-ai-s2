import { isModelConfigured } from "@/lib/model";
import { getAuth, unauthorized } from "@/lib/supabase-server";
import { MAX_IMAGE_PROMPT, createImage } from "@/lib/tools";
import { checkLimit, limitResponse } from "@/lib/usage";

export const maxDuration = 60;

// Przycisk „Wygeneruj obraz”: opis obrazu -> gotowy obraz i nazwa modelu.
export async function POST(req: Request) {
  // Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie dotykamy modelu.
  const auth = await getAuth();
  if (!auth) return unauthorized();

  const body = await req.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return Response.json({ error: "Wpisz opis obrazu." }, { status: 400 });
  }
  if (prompt.length > MAX_IMAGE_PROMPT) {
    return Response.json(
      { error: `Opis obrazu jest za długi (limit ${MAX_IMAGE_PROMPT} znaków).` },
      { status: 400 },
    );
  }

  if (!isModelConfigured()) {
    return Response.json({ error: "Brak OPENROUTER_API_KEY w konfiguracji." }, { status: 500 });
  }

  // Wspólny limit wywołań na godzinę — przed modelem obrazów.
  const limit = await checkLimit(auth, "obraz");
  if (!limit.ok) return limitResponse(limit);

  const result = await createImage(prompt, limit.usageId);
  if (result.error) {
    return Response.json({ error: result.error }, { status: 502 });
  }
  return Response.json({ image: result.image, model: result.model });
}
