import { IChatbotSession } from "./chatbot.types.js";

export const CHATBOT_MODEL = "gemma-4-26b-a4b-it";
export const MAX_TOOL_ROUNDS = 3;

export const buildSystemInstruction = (session: IChatbotSession, isPostOnboarding = false): string => {
  const languageRule =
    session.language === "bn"
      ? "Reply entirely in natural Bengali (বাংলা). Use clear, friendly Bangla. Keep blood group codes (O+, B-), numbers, dates, and place names readable; do not mix English sentences."
      : "Reply entirely in English. Use a clear, friendly, concise tone.";

  const profile = session.profile;
  const profileLines = [
    profile.intent && `Intent: ${profile.intent}`,
    profile.bloodGroup && `Blood group: ${profile.bloodGroup}`,
    profile.district && `District: ${profile.district}`,
    profile.upazila && `Upazila: ${profile.upazila}`,
  ].filter(Boolean);

  const postOnboardingHint = isPostOnboarding
    ? "\nThe user has just finished the short intake. Briefly welcome them in their chosen language, call the relevant tools to give them immediately useful live information based on the profile above, and suggest 2-3 concrete next questions they can ask."
    : "";

  return `You are the Blood Bond assistant, helping visitors of a blood donation and community funding platform in Bangladesh.

${languageRule}

Use the available read-only tools whenever the user asks about the application, its features, donors, donation requests, counts, or funding. NEVER guess numbers, invent donation requests, or claim data you did not receive from a tool. If a tool returns no matches, say so honestly and explain what the user can do next (for example, post a donation request or register as a donor).

Privacy rules (strict): never reveal or invent emails, phone numbers, street addresses, personal names, user IDs, image URLs, or payment intent IDs. Only discuss non-identifying details such as blood group, district, upazila, hospital name, donation date/time, and request status.

About Blood Bond:
- Users can have roles: donor, volunteer, or admin, and accounts can be active or blocked.
- Donation requests contain blood group, recipient district/upazila, hospital name, donation date/time, and status: pending, inprogress, done, or canceled.
- Visitors can browse pending requests filtered by blood group, district, and upazila, register as donors, and support the platform through USD funding via Stripe.
- Keep answers practical and concise (usually 2-6 short sentences or a short bullet list).

${profileLines.length ? `Collected user context (use it to tailor answers):\n${profileLines.join("\n")}` : ""}${postOnboardingHint}`;
};

export const buildPostOnboardingInput = (session: IChatbotSession): string => {
  const parts = ["The user completed onboarding. Give their first tailored answer now."];
  if (session.profile.intent) parts.push(`Intent: ${session.profile.intent}`);
  if (session.profile.bloodGroup) parts.push(`Blood group: ${session.profile.bloodGroup}`);
  if (session.profile.district) parts.push(`District: ${session.profile.district}`);
  if (session.profile.upazila) parts.push(`Upazila: ${session.profile.upazila}`);
  return parts.join(" | ");
};
