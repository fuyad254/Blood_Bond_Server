import { BloodGroup } from "../user/user.model.js";
import { getCopy } from "./chatbot.i18n.js";
import {
  ChatIntent,
  ChatLanguage,
  IOnboardingResult,
  IChatbotSession,
} from "./chatbot.types.js";

export const BLOOD_GROUPS: readonly BloodGroup[] = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const BENGALI_SCRIPT = /[\u0980-\u09FF]/;

const normalize = (text: string): string =>
  text.trim().toLowerCase().replace(/\s+/g, " ");

export const getIntentOptions = (language: ChatLanguage): string[] => {
  const { intentOptions } = getCopy(language);
  return [intentOptions.donate, intentOptions.request, intentOptions.info];
};

export const getBloodGroupOptions = (language: ChatLanguage): string[] => [
  ...BLOOD_GROUPS,
  getCopy(language).skipOption,
];

export const getLocationOptions = (language: ChatLanguage): string[] => [
  getCopy(language).anywhereOption,
  getCopy(language).skipOption,
];

export const currentQuestion = (session: IChatbotSession): { reply: string; options?: string[] } => {
  const copy = getCopy(session.language);
  switch (session.step) {
    case "language":
      return { reply: copy.languageQuestion, options: copy.languageOptions };
    case "intent":
      return { reply: copy.intentQuestion, options: getIntentOptions(session.language) };
    case "bloodGroup":
      return { reply: copy.bloodGroupQuestion, options: getBloodGroupOptions(session.language) };
    case "location":
      return { reply: copy.locationQuestion, options: getLocationOptions(session.language) };
    case "done":
      return { reply: "" };
  }
};

/** Exact language-switch commands so normal sentences aren't mistaken for a switch. */
export const getExplicitLanguageSwitch = (text: string): ChatLanguage | null => {
  const value = normalize(text).replace(/[.!?।]+$/g, "");
  if (["english", "en", "ইংরেজি", "ইংরেজি ভাষা"].includes(value)) return "en";
  if (["বাংলা", "bangla", "bengali", "bn"].includes(value)) return "bn";
  return null;
};

export const detectLanguage = (text: string): ChatLanguage | null => {
  if (BENGALI_SCRIPT.test(text)) return "bn";
  return getExplicitLanguageSwitch(text);
};

const isSkip = (text: string): boolean => {
  const value = normalize(text).replace(/[.!?।]+$/g, "");
  return [
    "skip", "anywhere", "all", "none", "পরে",
    "এড়িয়ে যান", "এড়িয়ে যাই", "যেকোনো জায়গা", "যেকোনো", "সব জায়গা",
  ].some((keyword) => value === keyword || value.includes(keyword));
};

const isRestart = (text: string): boolean => {
  const value = normalize(text).replace(/[.!?।]+$/g, "");
  return ["restart", "start over", "reset", "আবার শুরু", "নতুন করে শুরু", "রিস্টার্ট"].includes(value);
};

const looksLikeDirectQuestion = (text: string): boolean => {
  const wordCount = text.split(/\s+/).length;
  return (/[?؟]\s*$/.test(text) && wordCount >= 4) || /^(কীভাবে|কত|কোথায়|কোন|how many|what is|how do)/i.test(text);
};

const resolveIntent = (text: string, language: ChatLanguage): ChatIntent | null => {
  const value = normalize(text);
  const options = getIntentOptions(language);

  if (["1", "১"].includes(value) || value === normalize(options[0])) return "donate";
  if (["2", "২"].includes(value) || value === normalize(options[1])) return "request";
  if (["3", "৩"].includes(value) || value === normalize(options[2])) return "info";

  const patterns: Array<[ChatIntent, RegExp]> = [
    ["donate", /donat|donor|give blood|দান|দাতা|রক্ত দি/i],
    ["request", /request|need blood|find blood|অনুরোধ|রক্ত চাই|রক্ত খুঁজ|রক্ত প্রয়োজন|রক্ত লাগ/i],
    ["info", /about|info|learn|stat|overview|how .*work|তথ্য|কীভাবে|সম্পর্কে|পরিসংখ্যান|ব্লাড বন্ড/i],
  ];

  for (const [intent, pattern] of patterns) {
    if (pattern.test(value)) return intent;
  }
  return null;
};

export const parseBloodGroup = (text: string): BloodGroup | null => {
  const value = normalize(text);
  const direct = value.toUpperCase();
  if (BLOOD_GROUPS.includes(direct as BloodGroup)) return direct as BloodGroup;

  const englishMatch = value.match(/\b(ab|a|b|o)\s*(\+|minus|negative|-|pos|positive)/i);
  if (englishMatch) {
    const sign = /(\+|pos|positive)/i.test(englishMatch[2]) ? "+" : "-";
    return `${englishMatch[1].toUpperCase()}${sign}` as BloodGroup;
  }

  const banglaGroups: Array<[string, BloodGroup]> = [
    ["এবি পজিটিভ", "AB+"], ["এবি নেগেটিভ", "AB-"], ["এবি+", "AB+"], ["এবি-", "AB-"],
    ["এ পজিটিভ", "A+"], ["এ নেগেটিভ", "A-"], ["এ+", "A+"], ["এ-", "A-"],
    ["বি পজিটিভ", "B+"], ["বি নেগেটিভ", "B-"], ["বি+", "B+"], ["বি-", "B-"],
    ["ও পজিটিভ", "O+"], ["ও নেগেটিভ", "O-"], ["ও+", "O+"], ["ও-", "O-"],
  ];
  for (const [keyword, group] of banglaGroups) {
    if (value.includes(keyword)) return group;
  }
  return null;
};

/**
 * Handles the fixed intake steps. Returns { handled: false } when the user is
 * free-chatting, so the service can hand the message to Gemini with live tools.
 */
export const applyOnboarding = (session: IChatbotSession, message: string): IOnboardingResult => {
  const text = message.trim();
  const copy = getCopy(session.language);

  if (isRestart(text)) {
    const startCopy = getCopy("en");
    return {
      handled: true,
      patch: { step: "language", language: "en", profile: {}, interactionId: undefined, history: [] },
      reply: startCopy.languageQuestion,
      options: startCopy.languageOptions,
    };
  }

  if (session.step === "done") {
    return { handled: false };
  }

  // Allow asking a real question in the middle of onboarding without being trapped.
  if (looksLikeDirectQuestion(text)) {
    return { handled: false };
  }

  if (session.step !== "language") {
    const explicitSwitch = getExplicitLanguageSwitch(text);
    if (explicitSwitch && explicitSwitch !== session.language) {
      const nextCopy = getCopy(explicitSwitch);
      return {
        handled: true,
        patch: { language: explicitSwitch },
        reply: explicitSwitch === "bn" ? nextCopy.switchedToBn : nextCopy.switchedToEn,
        options: currentQuestion({ ...session, language: explicitSwitch }).options,
      };
    }
  }

  switch (session.step) {
    case "language": {
      const language = detectLanguage(text) ?? "en";
      const nextCopy = getCopy(language);
      return {
        handled: true,
        patch: { language, step: "intent" },
        reply: nextCopy.intentQuestion,
        options: getIntentOptions(language),
      };
    }

    case "intent": {
      const intent = resolveIntent(text, session.language);
      if (!intent) {
        return {
          handled: true,
          reply: copy.invalidIntent,
          options: getIntentOptions(session.language),
        };
      }
      return {
        handled: true,
        patch: { profile: { ...session.profile, intent }, step: "bloodGroup" },
        reply: copy.bloodGroupQuestion,
        options: getBloodGroupOptions(session.language),
      };
    }

    case "bloodGroup": {
      if (isSkip(text)) {
        return {
          handled: true,
          patch: { step: "location" },
          reply: copy.locationQuestion,
          options: getLocationOptions(session.language),
        };
      }
      const bloodGroup = parseBloodGroup(text);
      if (!bloodGroup) {
        return {
          handled: true,
          reply: copy.invalidBloodGroup,
          options: getBloodGroupOptions(session.language),
        };
      }
      return {
        handled: true,
        patch: { profile: { ...session.profile, bloodGroup }, step: "location" },
        reply: copy.locationQuestion,
        options: getLocationOptions(session.language),
      };
    }

    case "location": {
      const patch: Partial<IChatbotSession> = { step: "done" };
      if (!isSkip(text)) {
        const [district, upazila] = text.split(",").map((part) => part.trim()).filter(Boolean);
        patch.profile = {
          ...session.profile,
          district: district || undefined,
          upazila: upazila || undefined,
        };
      }
      return { handled: true, patch, needsAiAnswer: true };
    }
  }
};
