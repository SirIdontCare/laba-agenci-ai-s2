import { Output, generateText, isStepCount } from "ai";
import {
  COMPARISON_TABLE_INSTRUCTIONS,
  MAX_CRITERIA,
  MIN_CRITERIA,
  NO_DATA,
  NO_DEADLINE,
  REPORT_SECTIONS,
  comparisonSchema,
  findMission,
  notesSchema,
  type MissionResult,
  type SourceLink,
} from "@/lib/missions";
import { chatModel, isModelConfigured, webSearchTool } from "@/lib/model";
import { getAuth, unauthorized } from "@/lib/supabase-server";
import { MAX_STEPS } from "@/lib/tools";
import { UsageCounter, checkLimit, limitResponse, recordUsage } from "@/lib/usage";

export const maxDuration = 60;

// Błąd z komunikatem, który można pokazać użytkownikowi.
class MissionError extends Error {}

// Strona /misje: wybrana misja + pola formularza -> wynik na ekranie.
// Endpoint niczego nie zapisuje w bazie i niczego nie wysyła.
export async function POST(req: Request) {
  // Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie dotykamy modelu.
  const auth = await getAuth();
  if (!auth) return unauthorized();

  if (!isModelConfigured()) {
    return Response.json({ error: "Brak OPENROUTER_API_KEY w konfiguracji." }, { status: 500 });
  }

  // Wspólny limit wywołań na godzinę — zaraz po logowaniu, przed modelem.
  const limit = await checkLimit(auth, "misje");
  if (!limit.ok) return limitResponse(limit);

  const body = await req.json().catch(() => null);
  const mission = findMission(body?.mission);
  if (!mission) {
    return Response.json({ error: "Nie ma takiej misji. Wybierz misję z listy." }, { status: 400 });
  }

  // Pola formularza sprawdza serwer: każde musi być wypełnione i mieścić się w limicie znaków.
  const values: Record<string, string> = {};
  for (const field of mission.fields) {
    const raw = body?.values?.[field.name];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
      return Response.json({ error: `Wypełnij pole „${field.label}”.` }, { status: 400 });
    }
    if (value.length > field.maxLength) {
      return Response.json(
        { error: `Pole „${field.label}” jest za długie (limit ${field.maxLength} znaków).` },
        { status: 400 },
      );
    }
    values[field.name] = value;
  }

  // Zużycie tokenów ze wszystkich wywołań modelu w tej misji trafi do jednego wiersza rejestru.
  const used = new UsageCounter();
  try {
    let result: MissionResult;
    if (mission.id === "raport") result = await runReport(mission.instructions, values.temat, used);
    else if (mission.id === "porownanie") result = await runComparison(mission.instructions, values, used);
    else result = await runNotes(mission.instructions, values.notatki, used);
    return Response.json(result);
  } catch (error) {
    if (error instanceof MissionError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error(`Misja „${mission.name}” się nie udała:`, error);
    return Response.json({ error: "Misja się nie udała. Spróbuj ponownie za chwilę." }, { status: 502 });
  } finally {
    await recordUsage(limit.usageId, used);
  }
}

// Źródła bierzemy z wyników wyszukiwania (result.sources), a nie z tekstu modelu.
// Zostają tylko adresy stron (http/https), każdy raz.
function sourceLinks(sources: Awaited<ReturnType<typeof generateText>>["sources"]): SourceLink[] {
  const links = new Map<string, SourceLink>();
  for (const source of sources) {
    if (source.sourceType !== "url") continue;
    if (!/^https?:\/\//i.test(source.url) || links.has(source.url)) continue;
    links.set(source.url, { url: source.url, title: source.title?.trim() || source.url });
  }
  return [...links.values()];
}

// Tnie tekst raportu na sekcje według linii z nazwami sekcji.
// Gdy model nie trzymał się układu, cały tekst trafia do jednej sekcji „Raport”.
function splitReport(text: string): { title: string; text: string }[] {
  const sections: { title: string; text: string }[] = [];
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const heading = line.replace(/[#*:]/g, "").trim().toLowerCase();
    const title = REPORT_SECTIONS.find((name) => name.toLowerCase() === heading);
    if (title) sections.push({ title, text: "" });
    else if (sections.length > 0) sections[sections.length - 1].text += `${line}\n`;
  }
  const filled = sections.map((section) => ({ ...section, text: section.text.trim() })).filter((section) => section.text);
  return filled.length > 0 ? filled : [{ title: "Raport", text: text.trim() }];
}

// Misja „Raport”: wyszukiwanie w internecie + tekst raportu. Limit kroków jak w czacie.
async function runReport(instructions: string, topic: string, used: UsageCounter): Promise<MissionResult> {
  const result = await generateText({
    model: chatModel(),
    instructions,
    prompt: `Temat raportu: ${topic}`,
    tools: { wyszukiwanie: webSearchTool() },
    stopWhen: isStepCount(MAX_STEPS),
  });
  used.add(result);

  const text = result.text.trim();
  if (!text) throw new Error("Model nie zwrócił tekstu raportu.");
  return { kind: "raport", sections: splitReport(text), sources: sourceLinks(result.sources) };
}

// Misja „Porównanie trzech firm” w dwóch krokach:
// 1) zebranie informacji w internecie (tekst + źródła),
// 2) ułożenie tego tekstu w ustalone pola tabeli, sprawdzane na serwerze.
async function runComparison(
  instructions: string,
  values: Record<string, string>,
  used: UsageCounter,
): Promise<MissionResult> {
  const firmy = [values.firma1, values.firma2, values.firma3];
  const kryteria = values.kryteria
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (kryteria.length < MIN_CRITERIA || kryteria.length > MAX_CRITERIA) {
    throw new MissionError(`Podaj od ${MIN_CRITERIA} do ${MAX_CRITERIA} kryteriów, oddzielonych przecinkami.`);
  }

  const task = [
    "Firmy (w tej kolejności):",
    ...firmy.map((firma, index) => `${index + 1}. ${firma}`),
    "Kryteria (w tej kolejności):",
    ...kryteria.map((kryterium, index) => `${index + 1}. ${kryterium}`),
  ].join("\n");

  // Krok 1: agent szuka i pisze notatkę roboczą. Stąd bierzemy też źródła.
  const research = await generateText({
    model: chatModel(),
    instructions,
    prompt: task,
    tools: { wyszukiwanie: webSearchTool() },
    stopWhen: isStepCount(MAX_STEPS),
  });
  used.add(research);
  if (!research.text.trim()) throw new Error("Model nie zwrócił informacji o firmach.");

  // Krok 2: ten sam model, bez narzędzi — układa notatkę w pola tabeli.
  const table2 = await generateText({
    model: chatModel(),
    instructions: COMPARISON_TABLE_INSTRUCTIONS,
    prompt: `${task}\n\nNotatka robocza:\n${research.text}`,
    output: Output.object({ schema: comparisonSchema }),
  });
  used.add(table2);
  const { output } = table2;

  // Sprawdzamy wynik jeszcze raz po stronie serwera — modelowi nie ufamy na słowo.
  const checked = comparisonSchema.safeParse(output);
  if (!checked.success) throw new Error("Model zwrócił tabelę w złym formacie.");
  const table = checked.data;
  const complete =
    table.wiersze.length === kryteria.length && table.wiersze.every((row) => row.wartosci.length === firmy.length);
  if (!complete) throw new Error("Model zwrócił tabelę o złej liczbie wierszy albo kolumn.");

  return {
    kind: "porownanie",
    firmy,
    // Nazwy kryteriów i firm bierzemy z formularza, a od modelu tylko treść komórek.
    wiersze: table.wiersze.map((row, index) => ({
      kryterium: kryteria[index],
      wartosci: row.wartosci.map((value) => value.trim() || NO_DATA),
    })),
    rekomendacja: table.rekomendacja,
    uzasadnienie: table.uzasadnienie,
    sources: sourceLinks(research.sources),
  };
}

// Misja „Notatka ze spotkania”: bez narzędzi, wynik w ustalonych polach.
async function runNotes(instructions: string, notes: string, used: UsageCounter): Promise<MissionResult> {
  const result = await generateText({
    model: chatModel(),
    instructions,
    prompt: notes,
    output: Output.object({ schema: notesSchema }),
  });
  used.add(result);
  const { output } = result;

  const checked = notesSchema.safeParse(output);
  if (!checked.success) throw new Error("Model zwrócił notatkę w złym formacie.");
  return {
    kind: "notatka",
    ustalenia: checked.data.ustalenia,
    // Zadanie bez terminu dostaje dopisek „brak terminu” także wtedy, gdy model zostawił puste pole.
    zadania: checked.data.zadania.map((task) => ({
      kto: task.kto.trim() || "nie ustalono",
      co: task.co,
      termin: task.termin.trim() || NO_DEADLINE,
    })),
    pytania: checked.data.pytania,
  };
}
