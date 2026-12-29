import { ChatLanguage } from "./chatbot.types.js";

export interface IChatbotCopy {
  languageQuestion: string;
  languageOptions: string[];
  intentQuestion: string;
  intentOptions: { donate: string; request: string; info: string };
  bloodGroupQuestion: string;
  locationQuestion: string;
  anywhereOption: string;
  skipOption: string;
  restartOption: string;
  invalidIntent: string;
  invalidBloodGroup: string;
  invalidMessage: string;
  switchedToBn: string;
  switchedToEn: string;
  genericError: string;
}

export const CHATBOT_COPY: Record<ChatLanguage, IChatbotCopy> = {
  en: {
    languageQuestion:
      "Assalamu Alaikum! I'm the Blood Bond assistant. Which language would you like? / সালাম! আমি ব্লাড বন্ড সহায়ক। কোন ভাষায় কথা বলবেন?",
    languageOptions: ["English", "বাংলা"],
    intentQuestion: "How can I help you today?",
    intentOptions: {
      donate: "I want to donate blood",
      request: "I need blood / create a request",
      info: "Learn about Blood Bond & stats",
    },
    bloodGroupQuestion: "Which blood group are you interested in?",
    locationQuestion: "Which district / upazila? (comma separated, or type 'anywhere')",
    anywhereOption: "Anywhere",
    skipOption: "Skip",
    restartOption: "Restart",
    invalidIntent: "Please choose one of the options below so I can guide you.",
    invalidBloodGroup: "That doesn't look like a blood group. Try A+, A-, B+, B-, AB+, AB-, O+ or O-.",
    invalidMessage: "Please type a message.",
    switchedToBn: "বাংলা ভাষায় কথা বলব। কীভাবে সাহায্য করতে পারি?",
    switchedToEn: "Switched to English. How can I help you?",
    genericError: "Sorry, I couldn't process that right now. Please try again.",
  },
  bn: {
    languageQuestion:
      "সালাম! আমি ব্লাড বন্ড সহায়ক। কোন ভাষায় কথা বলবেন? / Which language would you like?",
    languageOptions: ["বাংলা", "English"],
    intentQuestion: "আজ আপনাকে কীভাবে সাহায্য করতে পারি?",
    intentOptions: {
      donate: "রক্ত দান করতে চাই",
      request: "রক্ত চাই / অনুরোধ তৈরি করব",
      info: "ব্লাড বন্ড ও পরিসংখ্যান জানতে চাই",
    },
    bloodGroupQuestion: "কোন রক্তের গ্রুপ খুঁজছেন?",
    locationQuestion: "কোন জেলা / উপজেলা? (কমা দিয়ে লিখুন, অথবা 'যেকোনো জায়গা' লিখুন)",
    anywhereOption: "যেকোনো জায়গা",
    skipOption: "এড়িয়ে যান",
    restartOption: "আবার শুরু",
    invalidIntent: "আপনি কী চান তা নির্বাচন করুন, তবে আমি সঠিকভাবে সাহায্য করতে পারব।",
    invalidBloodGroup: "এটি রক্তের গ্রুপ নয়। A+, A-, B+, B-, AB+, AB-, O+ বা O- লিখুন।",
    invalidMessage: "অনুগ্রহ করে একটি বার্তা লিখুন।",
    switchedToBn: "বাংলা ভাষায় কথা বলব। কীভাবে সাহায্য করতে পারি?",
    switchedToEn: "Switched to English. How can I help you?",
    genericError: "দুঃখিত, এখন এই অনুরোধটি প্রক্রিয়া করা যায়নি। আবার চেষ্টা করুন।",
  },
};

export const getCopy = (language: ChatLanguage): IChatbotCopy => CHATBOT_COPY[language];
