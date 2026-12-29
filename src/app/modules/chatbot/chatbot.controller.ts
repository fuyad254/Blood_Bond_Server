import { Request, Response } from "express";
import { getCopy } from "./chatbot.i18n.js";
import { sendMessage, startChat } from "./chatbot.service.js";

const start = async (_req: Request, res: Response): Promise<Response> => {
  try {
    const reply = await startChat();
    return res.status(201).json(reply);
  } catch (error) {
    console.error("[chatbot:start]", error);
    return res.status(500).json({ success: false, message: getCopy("en").genericError });
  }
};

const chat = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { sessionId, previousInteractionId, message } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }

    const reply = await sendMessage({
      ...(typeof sessionId === "string" ? { sessionId } : {}),
      ...(typeof previousInteractionId === "string" ? { previousInteractionId } : {}),
      message,
    });

    return res.json(reply);
  } catch (error) {
    console.error("[chatbot:chat]", error);
    return res.status(500).json({ success: false, message: getCopy("en").genericError });
  }
};

export default { start, chat };
