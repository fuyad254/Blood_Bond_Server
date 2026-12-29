import { Collection } from "mongodb";
import connetDB from "../../config/db.js";
import { IChatbotSession } from "./chatbot.types.js";

const SESSION_COLLECTION = "chatbot_sessions";

export const getChatbotSessionCollection = async (): Promise<Collection<IChatbotSession>> => {
  const db = await connetDB();
  return db.collection<IChatbotSession>(SESSION_COLLECTION);
};
