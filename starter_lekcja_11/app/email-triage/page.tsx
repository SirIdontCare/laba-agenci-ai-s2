import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/supabase-server";
import { MAX_MAILS, MAX_TRIAGE_TEXT } from "@/lib/triage";
import TriageForm from "../components/TriageForm";
import UserMenu from "../components/UserMenu";

// Triage maili: wklejasz kilka maili, a agent nadaje każdemu kategorię i priorytet
// oraz pisze szkic odpowiedzi (endpoint app/api/triage/route.ts).
// Niczego nie wysyła i niczego nie zapisuje w bazie.

export default function EmailTriagePage() {
  return (
    <main className="app">
      {/* Zalogowaną osobę znamy dopiero przy wejściu na stronę, dlatego ta część jest w Suspense. */}
      <Suspense fallback={<p className="muted">Ładowanie…</p>}>
        <Gate />
      </Suspense>
    </main>
  );
}

// Najpierw sprawdzamy, kto jest zalogowany. Bez tego przenosimy na /login.
async function Gate() {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { email, name, avatarUrl } = auth.user;

  return (
    <div className="card">
      <header>
        <h1>Triage maili</h1>
        <nav className="nav">
          <Link href="/">← Wróć do czatu</Link>
          <UserMenu user={{ email, name, avatarUrl }} />
        </nav>
      </header>

      <TriageForm maxMails={MAX_MAILS} maxText={MAX_TRIAGE_TEXT} />
    </div>
  );
}
