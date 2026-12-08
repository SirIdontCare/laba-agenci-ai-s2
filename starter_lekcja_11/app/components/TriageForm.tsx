"use client";

import { useState } from "react";
import type { TriageCard } from "@/lib/triage";

// Formularz triage: wysyła wklejone maile do /api/triage i pokazuje karty z wynikami.
// Nie ma tu przycisku „Wyślij” — szkic kopiujesz i wysyłasz sam, po przeczytaniu.
export default function TriageForm({ maxMails, maxText }: { maxMails: number; maxText: number }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cards, setCards] = useState<TriageCard[]>([]);
  const [copied, setCopied] = useState<number | null>(null); // numer karty, z której skopiowano szkic

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setCopied(null);

    // Puste pole sprawdzamy od razu, bez pytania serwera.
    if (!text.trim()) {
      setError("Wklej przynajmniej jeden mail.");
      return;
    }

    setBusy(true);
    const response = await fetch("/api/triage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy(false);

    if (response?.ok && Array.isArray(data?.mails)) {
      setCards(data.mails);
    } else {
      setCards([]);
      setError(data?.error ?? "Nie udało się posortować maili. Spróbuj ponownie.");
    }
  }

  async function copyDraft(index: number, draft: string) {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(index);
    } catch {
      setError("Nie udało się skopiować szkicu. Zaznacz tekst i skopiuj go ręcznie (Ctrl+C).");
    }
  }

  return (
    <>
      <form className="upload-form" onSubmit={submit}>
        <p className="muted">
          Wklej maile od klientów. Między mailami wstaw linię z samymi trzema myślnikami (---). Najwyżej {maxMails}{" "}
          maili naraz. Agent niczego nie wysyła — przygotowuje tylko szkice odpowiedzi.
        </p>
        <label>
          Maile
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={"Od: Jan Kowalski\nTemat: Pytanie o ofertę\nDzień dobry, …\n---\nOd: …"}
            maxLength={maxText}
          />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? "Agent sortuje…" : "Posortuj"}
        </button>
        {busy && <p className="muted">To może potrwać do pół minuty. Nie zamykaj strony.</p>}
        {error && <p className="error">{error}</p>}
      </form>

      {cards.length > 0 && (
        <div className="mission-cards">
          {cards.map((card, index) => (
            <article key={index} className="trip-card">
              {card.ok ? (
                <>
                  <span className="small">Mail {index + 1}</span>
                  <p className="value">{card.nadawca}</p>
                  <p>{card.temat}</p>
                  <div className="labels">
                    <span className="label">kategoria: {card.kategoria}</span>
                    <span className={`label priority-${card.priorytet === "wysoki" ? "high" : "normal"}`}>
                      priorytet: {card.priorytet}
                    </span>
                  </div>
                  <p className="muted">{card.uzasadnienie}</p>
                  <p className="draft">{card.szkic}</p>
                  <button type="button" className="ghost" onClick={() => copyDraft(index, card.szkic)}>
                    {copied === index ? "Skopiowano" : "Kopiuj szkic"}
                  </button>
                </>
              ) : (
                <>
                  <span className="small">Mail {index + 1}</span>
                  <p className="error">{card.error}</p>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
