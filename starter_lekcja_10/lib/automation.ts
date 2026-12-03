import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

// Endpointy dla automatu (cron, webhook) nie mają zalogowanej osoby.
// Zamiast logowania sprawdzają sekret z nagłówka Authorization: "Bearer <sekret>".
// Podajemy nazwę zmiennej, np. "CRON_SECRET" — wartość jest tylko w .env.local / na Vercel.
export function hasValidSecret(request: Request, envName: "CRON_SECRET" | "WEBHOOK_SECRET"): boolean {
  const secret = process.env[envName];
  if (!secret) return false; // brak zmiennej = nikt nie wchodzi
  const header = request.headers.get("authorization") ?? "";
  // Porównujemy skróty o stałej długości, żeby czas odpowiedzi nie zdradzał sekretu.
  const a = createHash("sha256").update(header).digest();
  const b = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(a, b);
}

// Odpowiedź, gdy sekretu brak albo się nie zgadza.
export function forbiddenForAutomation(): Response {
  return Response.json({ error: "Brak dostępu. Ten adres wymaga sekretu w nagłówku Authorization." }, { status: 401 });
}
