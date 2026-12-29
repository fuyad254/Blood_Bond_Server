import { Router } from "express";
import chatbotController from "./chatbot.controller.js";
import { verifyToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/start", verifyToken, chatbotController.start);
router.post("/",verifyToken, chatbotController.chat);

export const chatbotRouter = router;
