import { GoogleGenAI, GoogleGenAIInteraction } from "@google/genai";
import { ObjectId } from "mongodb";
import { env } from "../../config/env.js";
import { getCopy } from "./chatbot.i18n.js";
import { getChatbotSessionCollection } from "./chatbot.model.js";
import { applyOnboarding, detectLanguage, getExplicitLanguageSwitch } from "./chatbot.onboarding.js";
import {
  buildPostOnboardingInput,
  buildSystemInstruction,
  CHATBOT_MODEL,
  MAX_TOOL_ROUNDS,
} from "./chatbot.prompt.js";
import { CHATBOT_TOOLS, executeChatbotTool } from "./chatbot.tools.js";
import { IChatbotReply, IChatbotSession, IChatMessage } from "./chatbot.types.js";

const MAX_HISTORY = 20;

type FunctionResultInput = {
  type: "function_result";
  name: string;
  call_id: string;
  result: string;
};

interface ConversationStep {
  type: "user_input" | "model_output";
  content: Array<{ type: "text"; text: string }>;
}

type InteractionInput = string | FunctionResultInput[] | ConversationStep[];

interface InteractionParams {
  model: string;
  input: InteractionInput;
  previous_interaction_id?: string;
  system_instruction?: string;
  tools?: typeof CHATBOT_TOOLS;
  stream?: false;
}

let aiClient: GoogleGenAI | null = null;
const getAi = (): GoogleGenAI => {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.Gemini_API_Key });
  }
  return aiClient;
};

/** Retry transient Gemini rate-limit / capacity errors before surfacing a failure. */
const createInteractionWithRetry = async (
  ai: GoogleGenAI,
  params: InteractionParams,
): Promise<GoogleGenAIInteraction> => {
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return (await ai.interactions.create(params)) as GoogleGenAIInteraction;
    } catch (error) {
      const apiError = error as { status?: number; statusCode?: number; headers?: Headers };
      const status = apiError.status ?? apiError.statusCode;

      // A stale external interaction ID can be rejected by Gemini; retry without it.
      if (status === 400 && params.previous_interaction_id) {
        const { previous_interaction_id: _stale, ...fallbackParams } = params;
        return (await ai.interactions.create(fallbackParams)) as GoogleGenAIInteraction;
      }

      const retryable = status === undefined || status === 429 || status === 500 || status === 503;

      if (!retryable || attempt === maxRetries) throw error;

      const retryAfter = Number(apiError.headers?.get("retry-after"));
      const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 5000)
        : 2000 * (attempt + 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw new Error("Failed to create Gemini interaction");
};

export interface ISendMessageInput {
  sessionId?: string;
  previousInteractionId?: string;
  message: string;
}

const createSession = async (
  collection: Awaited<ReturnType<typeof getChatbotSessionCollection>>,
  options: { step: IChatbotSession["step"]; interactionId?: string } = { step: "done" },
): Promise<IChatbotSession> => {
  const now = new Date();
  const session: IChatbotSession = {
    language: "en",
    step: options.step,
    profile: {},
    history: [],
    ...(options.interactionId ? { interactionId: options.interactionId } : {}),
    createdAt: now,
    updatedAt: now,
  };
  const result = await collection.insertOne(session);
  return { ...session, _id: result.insertedId };
};

const resolveSession = async (
  collection: Awaited<ReturnType<typeof getChatbotSessionCollection>>,
  input: ISendMessageInput,
): Promise<IChatbotSession> => {
  const idCandidate = input.sessionId || input.previousInteractionId;
  if (idCandidate && ObjectId.isValid(idCandidate)) {
    const found = await collection.findOne({ _id: new ObjectId(idCandidate) });
    if (found) return found;
  }

  if (input.previousInteractionId) {
    const found = await collection.findOne({ interactionId: input.previousInteractionId });
    if (found) return found;
    return createSession(collection, { step: "done", interactionId: input.previousInteractionId });
  }

  return createSession(collection, { step: "done" });
};

const saveSession = async (
  collection: Awaited<ReturnType<typeof getChatbotSessionCollection>>,
  session: IChatbotSession,
  patch: Partial<IChatbotSession>,
  userText: string,
  botText: string,
): Promise<IChatbotSession> => {
  const now = new Date();
  const entries: IChatMessage[] = [];
  if (userText) entries.push({ role: "user", text: userText, createdAt: now });
  if (botText) entries.push({ role: "bot", text: botText, createdAt: now });

  const merged: IChatbotSession = { ...session, ...patch };
  const { _id, ...updatable } = merged;
  updatable.history = [...(session.history ?? []), ...entries].slice(-MAX_HISTORY);
  updatable.updatedAt = now;

  if (_id) {
    await collection.updateOne({ _id }, { $set: updatable });
  }
  return { ...updatable, _id };
};

/** Send our own capped history instead of chaining server-side interactions across turns. */
const buildTurnInput = (session: IChatbotSession, currentMessage: string): ConversationStep[] => [
  ...(session.history ?? []).slice(-10).map((message) => ({
    type: message.role === "user" ? ("user_input" as const) : ("model_output" as const),
    content: [{ type: "text" as const, text: message.text }],
  })),
  {
    type: "user_input" as const,
    content: [{ type: "text" as const, text: currentMessage }],
  },
];

const generateReply = async (
  session: IChatbotSession,
  input: string,
  isPostOnboarding = false,
): Promise<{ reply: string; interactionId?: string }> => {
  const ai = getAi();
  const systemInstruction = buildSystemInstruction(session, isPostOnboarding);
  const useLegacyServerHistory = session.history.length === 0 && Boolean(session.interactionId);
  let currentInput: InteractionInput = useLegacyServerHistory
    ? input
    : buildTurnInput(session, input);
  let previousInteractionId = useLegacyServerHistory ? session.interactionId : undefined;
  let lastInteractionId: string | undefined;
  let lastText: string | undefined;

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const interaction = await createInteractionWithRetry(ai, {
      model: CHATBOT_MODEL,
      stream: false,
      input: currentInput,
      ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
      system_instruction: systemInstruction,
      tools: CHATBOT_TOOLS,
    });

    lastInteractionId = interaction.id;
    previousInteractionId = interaction.id;
    lastText = interaction.output_text;

    const toolCalls = (interaction.steps ?? []).filter(
      (step): step is Extract<typeof step, { type: "function_call" }> =>
        step.type === "function_call",
    );

    if (toolCalls.length === 0) break;

    if (round === MAX_TOOL_ROUNDS) {
      const final = await createInteractionWithRetry(ai, {
        model: CHATBOT_MODEL,
        stream: false,
        input: "Answer the user's question now using only the tool results already available.",
        previous_interaction_id: interaction.id,
        system_instruction: systemInstruction,
      });
      return {
        reply: final.output_text?.trim() || getCopy(session.language).genericError,
        interactionId: final.id,
      };
    }

    const toolResults: FunctionResultInput[] = await Promise.all(
      toolCalls.map(async (call) => ({
        type: "function_result" as const,
        name: call.name,
        call_id: call.id,
        result: await executeChatbotTool(call.name, call.arguments as Record<string, unknown>),
      })),
    );
    currentInput = toolResults;
  }

  return {
    reply: lastText?.trim() || getCopy(session.language).genericError,
    interactionId: lastInteractionId,
  };
};

/** Create a fresh session and return the first (bilingual) language question. */
export const startChat = async (): Promise<IChatbotReply> => {
  const collection = await getChatbotSessionCollection();
  const session = await createSession(collection, { step: "language" });
  const copy = getCopy("en");

  return {
    sessionId: session._id!.toString(),
    reply: copy.languageQuestion,
    question: copy.languageQuestion,
    options: copy.languageOptions,
    language: "en",
    step: "language",
  };
};

/** Continue a chat: guided onboarding first, then live data-grounded free chat. */
export const sendMessage = async (input: ISendMessageInput): Promise<IChatbotReply> => {
  const message = input.message.trim();
  if (!message) {
    throw new Error("EMPTY_MESSAGE");
  }

  const collection = await getChatbotSessionCollection();
  let session = await resolveSession(collection, input);

  // Auto-switch to Bangla when a user writes in Bengali script; allow explicit English switch.
  if (session.step === "done") {
    const explicit = getExplicitLanguageSwitch(message);
    const detected = detectLanguage(message);
    if (explicit && explicit !== session.language) {
      session = { ...session, language: explicit };
    } else if (session.language === "en" && detected === "bn") {
      session = { ...session, language: "bn" };
    }
  }

  const onboarding = applyOnboarding(session, message);

  if (onboarding.handled && !onboarding.needsAiAnswer) {
    const patch = onboarding.patch ?? {};
    const updated = await saveSession(
      collection,
      session,
      patch,
      message,
      onboarding.reply ?? "",
    );
    const step = updated.step;
    return {
      sessionId: updated._id!.toString(),
      reply: onboarding.reply ?? "",
      question: onboarding.reply,
      options: onboarding.options,
      language: updated.language,
      step,
      interactionId: updated.interactionId,
    };
  }

  const isPostOnboarding = Boolean(onboarding.needsAiAnswer);
  const updatedSession: IChatbotSession = {
    ...session,
    ...(onboarding.patch ?? {}),
  };

  const generated = await generateReply(
    updatedSession,
    isPostOnboarding ? buildPostOnboardingInput(updatedSession) : message,
    isPostOnboarding,
  );

  const saved = await saveSession(
    collection,
    session,
    { ...onboarding.patch, interactionId: generated.interactionId },
    message,
    generated.reply,
  );

  return {
    sessionId: saved._id!.toString(),
    reply: generated.reply,
    interactionId: generated.interactionId,
    language: saved.language,
    step: saved.step,
  };
};
