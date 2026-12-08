import {
  Output,
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateText,
  isStepCount,
  streamText,
  toUIMessageStream,
  type InferUIMessageChunk,
  type UIMessage,
} from "ai";
import { createConversation, messageText, saveExchange } from "@/lib/conversations";
import { BLOCKED_REPLY, checkAnswer, checkChatMessage } from "@/lib/guard";
import { chatModel, isModelConfigured } from "@/lib/model";
import { ANALYSIS_INSTRUCTIONS, INSTRUCTIONS, analysisSchema } from "@/lib/persona";
import { loadProfile, profileInstructions, type Profile } from "@/lib/profile";
import { logSecurityEvent } from "@/lib/security-events";
import { getAuth, unauthorized, type Auth } from "@/lib/supabase-server";
import { MAX_STEPS, createAgentTools, type AgentMetadata, type AgentTools } from "@/lib/tools";
import { UsageCounter, checkLimit, limitResponse, recordUsage } from "@/lib/usage";

export const maxDuration = 60;

const ALLOWED_IMAGES = ["image/jpeg", "image/png", "image/webp"];

// Jeden endpoint agenta. Pole mode wybiera sposób pracy:
// - "chat": rozmowa na żywo z narzędziami, zapisywana w bazie,
// - "analyze": wynik w ustalonym kształcie (JSON).
export async function POST(req: Request) {
  // 1. Najpierw sprawdzamy, kto jest zalogowany. Bez tego nie dotykamy ani bazy, ani modelu.
  const auth = await getAuth();
  if (!auth) return unauthorized();

  if (!isModelConfigured()) {
    return Response.json({ error: "Brak OPENROUTER_API_KEY w konfiguracji." }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (body?.mode !== "chat" && body?.mode !== "analyze") {
    return Response.json({ error: 'Nieznany tryb. Użyj mode: "chat" albo "analyze".' }, { status: 400 });
  }

  // 2. Wspólny limit wywołań na godzinę — zaraz po logowaniu, zanim cokolwiek trafi do modelu.
  const limit = await checkLimit(auth, body.mode === "chat" ? "rozmowa" : "analiza");
  if (!limit.ok) return limitResponse(limit);

  if (body.mode === "chat") return chat(auth, limit.usageId, body.messages, body.conversationId);
  return analyze(auth, limit.usageId, body.text);
}

type AgentMessage = UIMessage<AgentMetadata>;
type AgentChunk = InferUIMessageChunk<AgentMessage>;

// Tekst wpisany przez użytkownika w jednej wiadomości (same części tekstowe).
function typedText(message: UIMessage): string {
  if (!Array.isArray(message.parts)) return "";
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("\n");
}

// Wszystkie teksty z jednego kawałka odpowiedzi (także argumenty i wyniki narzędzi).
function stringsIn(value: unknown, found: string[] = []): string[] {
  if (typeof value === "string") found.push(value);
  else if (Array.isArray(value)) for (const item of value) stringsIn(item, found);
  else if (value && typeof value === "object") for (const item of Object.values(value)) stringsIn(item, found);
  return found;
}

// Cały tekst odpowiedzi do sprawdzenia przez filtr wyjścia. Kawałki tekstu pisanego na żywo
// sklejamy bez odstępów — znacznik rozbity na dwa kawałki („LABA-TE” + „ST-01”) też zostanie złapany.
function answerText(chunks: AgentChunk[]): string {
  let written = "";
  const other: string[] = [];
  for (const chunk of chunks) {
    if (chunk.type === "text-delta" || chunk.type === "reasoning-delta") written += chunk.delta;
    else if (chunk.type === "tool-input-delta") written += chunk.inputTextDelta;
    else if (chunk.type !== "start" && chunk.type !== "finish" && chunk.type !== "message-metadata") stringsIn(chunk, other);
  }
  return `${written}\n${other.join("\n")}`;
}

// Odpowiedź zastępcza: zostają informacje o odpowiedzi (numer rozmowy, model, kroki),
// a cała treść — tekst, narzędzia, źródła — znika. Użytkownik widzi jedno zdanie.
function blockedAnswer(chunks: AgentChunk[]): AgentChunk[] {
  const kept = chunks.filter((chunk) => chunk.type === "start" || chunk.type === "message-metadata");
  const finish = chunks.filter((chunk) => chunk.type === "finish");
  return [
    ...(kept.length > 0 ? kept : [{ type: "start" } as AgentChunk]),
    { type: "text-start", id: "blocked" },
    { type: "text-delta", id: "blocked", delta: BLOCKED_REPLY },
    { type: "text-end", id: "blocked" },
    ...(finish.length > 0 ? finish : [{ type: "finish" } as AgentChunk]),
  ];
}

async function chat(
  auth: Auth,
  usageId: number | null, // wiersz rejestru użycia, do którego dopiszemy tokeny
  messages: UIMessage[] | undefined,
  conversationIdFromClient: unknown,
) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: "Brak wiadomości." }, { status: 400 });
  }

  // Zdjęcia od użytkownika: przepuszczamy tylko jpg, png i webp.
  const badFile = messages.some(
    (message) =>
      Array.isArray(message.parts) &&
      message.parts.some((part) => part.type === "file" && !ALLOWED_IMAGES.includes(part.mediaType)),
  );
  if (badFile) {
    return Response.json({ error: "Można dodać tylko zdjęcie jpg, png albo webp." }, { status: 400 });
  }

  // 3. Baza: wczytujemy profil zalogowanej osoby i ustalamy, do której rozmowy trafi zapis.
  //    Używamy jej klienta (auth.db), więc RLS oddaje i przyjmuje tylko jej wiersze.
  //    Gdy baza nie działa, czat odpowiada dalej — tylko bez pamięci.
  const lastMessage = messages[messages.length - 1];

  // Walidacja wejścia: ostatnia wiadomość musi być od użytkownika, niepusta, najwyżej 4000 znaków
  // i bez zwrotów z listy prób manipulacji (lib/blocked-phrases.ts). Odrzucona nie trafia do modelu.
  const rejection = lastMessage.role === "user" ? checkChatMessage(typedText(lastMessage)) : checkChatMessage("");
  if (rejection) {
    // Do zdarzeń trafia tylko krótki powód — nigdy treść odrzuconej wiadomości.
    await logSecurityEvent(auth.user, "odrzucone wejście", rejection.reason);
    return Response.json({ error: rejection.message }, { status: 400 });
  }
  // Wcześniej odrzucone wiadomości przeglądarka przysyła ponownie razem z historią — pomijamy je,
  // żeby nie trafiły do modelu „tylnymi drzwiami” przy następnym pytaniu.
  const history = messages.filter(
    (message, index) => index === messages.length - 1 || message.role !== "user" || !checkChatMessage(typedText(message)),
  );

  const userText = messageText(lastMessage);
  let profile: Profile | null = null;
  let conversationId: number | undefined;

  try {
    profile = await loadProfile(auth);
  } catch (error) {
    console.error("Nie udało się wczytać profilu:", error);
  }
  try {
    // Przeglądarka przysyła numer rozmowy. Gdy go nie ma, pierwsza wiadomość tworzy nową rozmowę.
    if (typeof conversationIdFromClient === "number" && Number.isInteger(conversationIdFromClient)) {
      conversationId = conversationIdFromClient;
    } else if (userText) {
      conversationId = await createConversation(auth.db, userText);
    }
  } catch (error) {
    console.error("Nie udało się utworzyć rozmowy:", error);
  }

  // 4. Wysyłamy rozmowę do modelu. Pętla ReAct: model myśli, używa narzędzia,
  //    czyta wynik i decyduje, co dalej. Limit kroków (MAX_STEPS) pilnuje, żeby się skończyła.
  //    Profil dołączamy do instrukcji jako dane o użytkowniku.
  const agentTools = createAgentTools(auth); // narzędzia tej osoby (zapiszProfil zapisuje jej profil)
  const result = streamText({
    model: chatModel(),
    instructions: `${INSTRUCTIONS}\n\n${profileInstructions(profile)}`,
    messages: await convertToModelMessages(history, { tools: agentTools }),
    tools: agentTools,
    stopWhen: isStepCount(MAX_STEPS),
  });

  // Odpowiedź ma powstać do końca (i zapisać się w bazie) nawet wtedy,
  // gdy ktoś w trakcie zamknie kartę albo odświeży stronę.
  result.consumeStream();

  let steps = 0;
  let finalMessage: AgentMessage | undefined;

  // 5. Odpowiedź w formacie czatu, razem ze źródłami i informacjami o odpowiedzi.
  const answer = toUIMessageStream<AgentTools, AgentMessage>({
    stream: result.stream,
    tools: agentTools,
    sendSources: true,
    onError: () => "Model nie odpowiedział. Spróbuj ponownie za chwilę.",
    messageMetadata: ({ part }) => {
      // Na początku odpowiedzi przeglądarka dostaje numer rozmowy — kolejne wiadomości dopisze do niej.
      if (part.type === "start") return { conversationId };
      if (part.type === "finish-step") {
        steps += 1;
        return { model: part.response.modelId };
      }
      if (part.type === "finish") {
        return {
          conversationId,
          steps,
          fetchedAt: new Date().toLocaleString("pl-PL", {
            timeZone: "Europe/Warsaw",
            dateStyle: "short",
            timeStyle: "short",
          }),
          // Ostatni krok skończył się prośbą o narzędzie = zabrakło kroków na odpowiedź.
          stoppedAtLimit: steps >= MAX_STEPS && part.finishReason === "tool-calls",
        };
      }
    },
    onEnd: ({ responseMessage }) => {
      finalMessage = responseMessage;
    },
  });

  // 6. Filtr wyjścia. Odpowiedź wysyłamy dopiero po sprawdzeniu całości: najpierw zbieramy
  //    wszystkie kawałki na serwerze, potem filtr decyduje, co trafi do przeglądarki i do bazy.
  //    Dzięki temu niedozwolony tekst nie mignie na ekranie — kosztem efektu pisania na żywo.
  const checked = new ReadableStream<AgentChunk>({
    async start(controller) {
      const chunks: AgentChunk[] = [];
      try {
        const reader = answer.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }
      } catch (error) {
        console.error("Odpowiedź modelu się urwała:", error instanceof Error ? error.message : error);
        chunks.push({ type: "error", errorText: "Model nie odpowiedział. Spróbuj ponownie za chwilę." });
      }

      // Rejestr użycia: tokeny ze wszystkich kroków rozmowy (result.usage) i model, który odpowiedział.
      try {
        const used = new UsageCounter();
        used.add({ usage: await result.usage, response: await result.response });
        await recordUsage(usageId, used);
      } catch (error) {
        console.error("Nie udało się odczytać zużycia tokenów:", error instanceof Error ? error.message : error);
      }

      const blocked = checkAnswer(answerText(chunks));
      if (blocked) await logSecurityEvent(auth.user, "zatrzymana odpowiedź", blocked);

      // 7. Zapis do bazy: raz, po zakończeniu całej odpowiedzi. Zatrzymana odpowiedź
      //    trafia do historii jako zdanie zastępcze — niedozwolonego tekstu nie zapisujemy.
      const assistantText = blocked ? BLOCKED_REPLY : finalMessage ? messageText(finalMessage) : "";
      if (conversationId && userText && assistantText) {
        try {
          await saveExchange(auth.db, conversationId, userText, assistantText);
        } catch (error) {
          console.error("Nie udało się zapisać wiadomości:", error);
        }
      }

      try {
        for (const chunk of blocked ? blockedAnswer(chunks) : chunks) controller.enqueue(chunk);
        controller.close();
      } catch {
        // Ktoś zamknął kartę przed końcem odpowiedzi — nie ma już komu jej wysłać.
      }
    },
  });

  return createUIMessageStreamResponse({ stream: checked });
}

async function analyze(auth: Auth, usageId: number | null, rawText: unknown) {
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (!text) {
    return Response.json({ error: "Wpisz wiadomość do analizy." }, { status: 400 });
  }
  if (text.length > 4000) {
    return Response.json({ error: "Wiadomość jest za długa (limit 4000 znaków)." }, { status: 400 });
  }

  try {
    // Model ma zwrócić dane dokładnie w kształcie analysisSchema.
    const result = await generateText({
      model: chatModel(),
      instructions: ANALYSIS_INSTRUCTIONS,
      prompt: text,
      output: Output.object({ schema: analysisSchema }),
    });
    const { output } = result;

    // Rejestr użycia: tokeny i model z tego wywołania.
    const used = new UsageCounter();
    used.add(result);
    await recordUsage(usageId, used);

    // Sprawdzamy wynik jeszcze raz po stronie serwera — modelowi nie ufamy na słowo.
    const checked = analysisSchema.safeParse(output);
    if (!checked.success) {
      return Response.json({ error: "Model zwrócił dane w złym formacie." }, { status: 502 });
    }
    // Filtr wyjścia: analiza dostaje tę samą instrukcję co rozmowa, więc szkic też sprawdzamy.
    const blocked = checkAnswer(checked.data.draft);
    if (blocked) {
      await logSecurityEvent(auth.user, "zatrzymana odpowiedź", `${blocked} (analiza)`);
      return Response.json({ error: `${BLOCKED_REPLY}.` }, { status: 502 });
    }
    return Response.json(checked.data);
  } catch {
    return Response.json({ error: "Nie udało się przeanalizować wiadomości." }, { status: 502 });
  }
}
