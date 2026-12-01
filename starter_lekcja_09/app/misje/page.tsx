import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { missionList } from "@/lib/missions";
import { getAuth } from "@/lib/supabase-server";
import MissionForm from "../components/MissionForm";
import UserMenu from "../components/UserMenu";

// Misje: gotowe scenariusze pracy agenta. Wybierasz misję, wypełniasz formularz
// i dostajesz wynik w ustalonej formie (endpoint app/api/misje/route.ts).
// Lista misji i ich instrukcje są w jednym miejscu: lib/missions.ts.

export default function MissionsPage() {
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
        <h1>Misje</h1>
        <nav className="nav">
          <Link href="/">← Wróć do czatu</Link>
          <UserMenu user={{ email, name, avatarUrl }} />
        </nav>
      </header>

      {/* Przeglądarka dostaje nazwy, opisy i pola misji — instrukcje dla modelu zostają na serwerze. */}
      <MissionForm missions={missionList()} />
    </div>
  );
}
