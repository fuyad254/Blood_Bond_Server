import { ObjectId } from "mongodb";
import { BloodGroup } from "../user/user.model.js";

export type ChatLanguage = "en" | "bn";
export type OnboardingStep = "language" | "intent" | "bloodGroup" | "location" | "done";
export type ChatIntent = "donate" | "request" | "info";

export interface IChatProfile {
  intent?: ChatIntent;
  bloodGroup?: BloodGroup;
  district?: string;
  upazila?: string;
}

export interface IChatMessage {
  role: "user" | "bot";
  text: string;
  createdAt: Date;
}

export interface IChatbotSession {
  _id?: ObjectId;
  interactionId?: string;
  language: ChatLanguage;
  step: OnboardingStep;
  profile: IChatProfile;
  history: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IChatbotReply {
  sessionId: string;
  reply: string;
  interactionId?: string;
  language: ChatLanguage;
  step: OnboardingStep;
  question?: string;
  options?: string[];
}

export interface IOnboardingResult {
  handled: boolean;
  needsAiAnswer?: boolean;
  patch?: Partial<IChatbotSession>;
  reply?: string;
  question?: string;
  options?: string[];
}
