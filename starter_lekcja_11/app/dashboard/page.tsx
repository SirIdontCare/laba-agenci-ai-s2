import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { generateText } from "ai";
import { chatModel, isModelConfigured } from "@/lib/model";
import { dzisiaj } from "@/lib/sources";
import { getAuth, type Auth } from "@/lib/supabase-server";
import { zbierzKarty, type Karta } from "@/lib/trip";
import { UsageCounter, checkLimit, recordUsage } from "@/lib/usage";
import UserMenu from "../components/UserMenu";

// Asystent podróży: pięć kart z pięciu źródeł i krótkie podsumowanie od agenta.
// Strona działa na serwerze. Formularz wysyła miasto i datę w adresie
// (/dashboard?miasto=Lizbona&data=2026-11-25), a serwer pobiera świeże dane przy każdym wejściu.

type Params = PageProps<"/dashboard">["searchParams"];

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <main className="app">
      {/* Zalogowaną osobę i adres znamy dopiero przy wejściu na stronę, dlatego ta część jest w Suspense. */}
      <Suspense fallback={<p className="muted">Ładowanie…</p>}>
        <Gate searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie pobieramy żadnych danych — przenosimy na /login.
async function Gate({ searchParams }: { searchParams: Params }) {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  const { email, name, avatarUrl } = auth.user;

  const params = await searchParams;
  const miasto = typeof params.miasto === "string" ? params.miasto.trim() : "";
  const data = typeof params.data === "string" && params.data ? params.data : dzisiaj();

  return (
    <div className="card dashboard">
      <header>
        <h1>Asystent podróży</h1>
        <nav className="nav">
          <Link href="/">← Wróć do czatu</Link>
          <UserMenu user={{ email, name, avatarUrl }} />
        </nav>
      </header>

      <form className="trip-form" action="/dashboard" method="get">
        <label>
          Dokąd jedziesz?
          <input name="miasto" defaultValue={miasto} placeholder="np. Lizbona" maxLength={80} required />
        </label>
        <label>
          Kiedy?
          <input name="data" type="date" defaultValue={data} required />
        </label>
        <button type="submit">Sprawdź</button>
      </form>

      {miasto ? (
        <Trip auth={auth} miasto={miasto} data={data} />
      ) : (
        <p className="muted">Wpisz miasto i datę, a potem kliknij „Sprawdź”.</p>
      )}
    </div>
  );
}

async function Trip({ auth, miasto, data }: { auth: Auth; miasto: string; data: string }) {
  const podroz = await zbierzKarty(miasto, data);
  if ("blad" in podroz) return <p className="error">{podroz.blad}</p>;

  return (
    <>
      <h2>
        {podroz.miejsce.nazwa}, {podroz.miejsce.kraj} — {podroz.data}
      </h2>

      <div className="trip-cards">
        {podroz.karty.map((karta) => (
          <section key={karta.tytul} className="trip-card">
            <h2>{karta.tytul}</h2>
            <p className={karta.ok ? "value" : "error"}>{karta.wartosc}</p>
            {karta.szczegoly && <p>{karta.szczegoly}</p>}
            {karta.link && (
              <p>
                <a href={karta.link} target="_blank" rel="noreferrer">
                  Czytaj w Wikipedii
                </a>
              </p>
            )}
            <span className="small">
              źródło: {karta.zrodlo} · pobrano: {karta.pobrano}
            </span>
          </section>
        ))}
      </div>

      {/* Ten sam adres wysłany jeszcze raz = serwer pobiera dane ponownie. */}
      <form className="trip-form" action="/dashboard" method="get">
        <input type="hidden" name="miasto" value={miasto} />
        <input type="hidden" name="data" value={podroz.data} />
        <button type="submit" className="ghost">
          Odśwież
        </button>
      </form>

      <section className="trip-summary">
        <h2>Podsumowanie od agenta</h2>
        {/* Karty widać od razu, a podsumowanie dochodzi, gdy model skończy pisać. */}
        <Suspense fallback={<p className="muted">Agent pisze podsumowanie…</p>}>
          <Summary auth={auth} miasto={podroz.miejsce.nazwa} data={podroz.data} karty={podroz.karty} />
        </Suspense>
      </section>
    </>
  );
}

// Jedyna część dashboardu, która używa modelu AI. Dostaje wyłącznie dane z kart.
async function Summary({ auth, miasto, data, karty }: { auth: Auth; miasto: string; data: string; karty: Karta[] }) {
  if (!isModelConfigured()) {
    return <p className="muted">Brak OPENROUTER_API_KEY w konfiguracji — podsumowanie jest niedostępne.</p>;
  }

  // Wspólny limit wywołań na godzinę — podsumowanie też wywołuje model.
  const limit = await checkLimit(auth, "dashboard");
  if (!limit.ok) return <p className="error">{limit.message}</p>;

  const dane = karty
    .map((karta) => `${karta.tytul}: ${karta.ok ? `${karta.wartosc}. ${karta.szczegoly ?? ""}` : "brak danych"}`)
    .join("\n");

  try {
    const result = await generateText({
      model: chatModel(),
      instructions:
        "Jesteś asystentem podróży. Na podstawie podanych danych napisz po polsku 2–3 zdania: " +
        "co spakować i na co uważać. Korzystaj tylko z tych danych, niczego nie wymyślaj. " +
        "Jeśli jakiegoś źródła brakuje, powiedz to wprost.",
      prompt: `Podróż: ${miasto}, ${data}.\n\n${dane}`,
    });
    // Rejestr użycia: tokeny i model z tego wywołania.
    const used = new UsageCounter();
    used.add(result);
    await recordUsage(limit.usageId, used);
    const { text } = result;
    return <p>{text.trim() || "Agent nie przygotował podsumowania. Kliknij „Odśwież”."}</p>;
  } catch {
    return <p className="muted">Agent nie odpowiedział — podsumowanie jest teraz niedostępne. Karty powyżej są aktualne.</p>;
  }
}
