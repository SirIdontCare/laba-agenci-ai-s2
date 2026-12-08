"use client";

import { useState } from "react";
import type { MissionInfo, MissionResult, SourceLink } from "@/lib/missions";

// Lista źródeł: klikalne linki do stron, które wróciły z wyszukiwania.
// Gdy wyszukiwanie nic nie zwróciło, mówimy to wprost.
function Sources({ sources }: { sources: SourceLink[] }) {
  return (
    <section className="sources">
      <h3>Źródła</h3>
      {sources.length > 0 ? (
        <ul>
          {sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">
          Wyszukiwanie nie zwróciło żadnych źródeł. Potraktuj ten wynik jako niesprawdzony i uruchom misję jeszcze raz.
        </p>
      )}
    </section>
  );
}

// Lista punktów albo informacja, że sekcja jest pusta.
function Points({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="muted">Brak.</p>;
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

// Wynik misji. Każdy rodzaj wyniku (kind) ma swój wygląd.
function Result({ result }: { result: MissionResult }) {
  if (result.kind === "raport") {
    return (
      <div className="mission-result">
        {result.sections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <p className="draft">{section.text}</p>
          </section>
        ))}
        <Sources sources={result.sources} />
      </div>
    );
  }

  if (result.kind === "porownanie") {
    return (
      <div className="mission-result">
        <div className="table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Kryterium</th>
                {result.firmy.map((firma, index) => (
                  <th key={index}>{firma}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.wiersze.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th>{row.kryterium}</th>
                  {row.wartosci.map((value, index) => (
                    <td key={index}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <section>
          <h3>Rekomendacja: {result.rekomendacja}</h3>
          <p>{result.uzasadnienie}</p>
        </section>
        <Sources sources={result.sources} />
      </div>
    );
  }

  return (
    <div className="mission-result">
      <section>
        <h3>Ustalenia</h3>
        <Points items={result.ustalenia} />
      </section>
      <section>
        <h3>Zadania</h3>
        {result.zadania.length === 0 ? (
          <p className="muted">Brak.</p>
        ) : (
          <div className="table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Kto</th>
                  <th>Co</th>
                  <th>Do kiedy</th>
                </tr>
              </thead>
              <tbody>
                {result.zadania.map((task, index) => (
                  <tr key={index}>
                    <td>{task.kto}</td>
                    <td>{task.co}</td>
                    <td>{task.termin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section>
        <h3>Pytania otwarte</h3>
        <Points items={result.pytania} />
      </section>
    </div>
  );
}

// Strona /misje: wybór misji, formularz z jej polami i wynik. Wysyła dane do /api/misje.
export default function MissionForm({ missions }: { missions: MissionInfo[] }) {
  const [missionId, setMissionId] = useState(missions[0]?.id ?? "");
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MissionResult | null>(null);

  const mission = missions.find((item) => item.id === missionId);

  // Zmiana misji czyści formularz i poprzedni wynik.
  function choose(id: string) {
    if (busy || id === missionId) return;
    setMissionId(id);
    setValues({});
    setError("");
    setResult(null);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !mission) return;
    setError("");

    // Puste pola sprawdzamy od razu, bez pytania serwera.
    const empty = mission.fields.find((field) => !values[field.name]?.trim());
    if (empty) {
      setError(`Wypełnij pole „${empty.label}”.`);
      return;
    }

    setBusy(true);
    setResult(null);
    const response = await fetch("/api/misje", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mission: mission.id, values }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy(false);

    if (response?.ok && data?.kind) {
      setResult(data as MissionResult);
    } else {
      setError(data?.error ?? "Misja się nie udała. Spróbuj ponownie.");
    }
  }

  return (
    <>
      <div className="mission-list">
        {missions.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mission-option${item.id === missionId ? " active" : ""}`}
            onClick={() => choose(item.id)}
            disabled={busy}
          >
            <strong>{item.name}</strong>
            <span className="small">{item.description}</span>
          </button>
        ))}
      </div>

      {mission && (
        <form className="upload-form mission-form" onSubmit={submit}>
          {mission.fields.map((field) => (
            <label key={field.name}>
              {field.label}
              {field.kind === "textarea" ? (
                <textarea
                  value={values[field.name] ?? ""}
                  onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                />
              ) : (
                <input
                  value={values[field.name] ?? ""}
                  onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                />
              )}
            </label>
          ))}
          <button type="submit" disabled={busy}>
            {busy ? "Agent pracuje…" : "Uruchom misję"}
          </button>
          {busy && <p className="muted">Misja może potrwać do minuty. Nie zamykaj strony.</p>}
          {error && <p className="error">{error}</p>}
        </form>
      )}

      {result && <Result result={result} />}
    </>
  );
}
