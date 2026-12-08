import "server-only";
import type { AppUser } from "@/lib/supabase-server";

// Administrator = zalogowana osoba, której e-mail jest na liście w zmiennej ADMIN_EMAILS
// (adresy po przecinku). Sprawdzamy to wyłącznie na serwerze, na podstawie sesji z getAuth().
// Pusta albo brakująca zmienna = nikt nie jest administratorem.
export function isAdmin(user: AppUser): boolean {
  const email = user.email.trim().toLowerCase();
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email);
}

export const NO_ACCESS = "Brak dostępu";

// Odpowiedź endpointu dla zalogowanej osoby, która nie jest administratorem.
export function forbidden(): Response {
  return Response.json({ error: `${NO_ACCESS}. Ta funkcja jest tylko dla administratora.` }, { status: 403 });
}
