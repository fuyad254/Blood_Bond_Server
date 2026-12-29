import { Router } from "express";
import chatbotController from "./chatbot.controller.js";

const router = Router();

router.post("/start", chatbotController.start);
router.post("/", chatbotController.chat);

export const chatbotRouter = router;
