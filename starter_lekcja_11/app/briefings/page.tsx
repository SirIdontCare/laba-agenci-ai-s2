import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { listBriefings, type Briefing } from "@/lib/briefings";
import { isDatabaseConfigured } from "@/lib/supabase";
import { getAuth } from "@/lib/supabase-server";
import UserMenu from "../components/UserMenu";

// Briefingi: wszystko, co agent zrobił sam — poranne podsumowania (cron) i reakcje na zdarzenia (webhook).
// Raporty są wspólne dla wszystkich zalogowanych osób.

export default function BriefingsPage() {
  return (
    <main className="app">
      {/* Zalogowaną osobę znamy dopiero przy wejściu na stronę, dlatego ta część jest w Suspense. */}
      <Suspense fallback={<p className="muted">Ładowanie…</p>}>
        <Gate />
      </Suspense>
    </main>
  );
}

function when(iso: string): string {
  return new Date(iso).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "medium", timeStyle: "short" });
}

// Najpierw sprawdzamy, kto jest zalogowany. Dopiero potem serwer czyta tabelę kluczem secret.
async function Gate() {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { email, name, avatarUrl } = auth.user;

  let briefings: Briefing[] = [];
  let problem = "";
  if (!isDatabaseConfigured()) problem = "Baza nie jest podłączona: brakuje SUPABASE_URL albo SUPABASE_SECRET_KEY.";
  else {
    try {
      briefings = await listBriefings(20);
    } catch {
      problem = "Nie udało się wczytać raportów. Sprawdź, czy w Supabase jest tabela briefings (baza.sql, „Lekcja 9”).";
    }
  }

  return (
    <div className="card">
      <header>
        <h1>Briefingi</h1>
        <nav className="nav">
          <Link href="/">← Wróć do czatu</Link>
          <UserMenu user={{ email, name, avatarUrl }} />
        </nav>
      </header>

      {problem ? <p className="muted">{problem}</p> : null}
      {!problem && briefings.length === 0 ? <p className="muted">Nie ma jeszcze żadnych raportów.</p> : null}

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "1rem" }}>
        {briefings.map((item) => (
          <li key={item.id}>
            <p className="muted">{when(item.created_at)}</p>
            <p style={{ whiteSpace: "pre-wrap" }}>{item.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
