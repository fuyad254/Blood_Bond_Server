import { GoogleGenAI } from "@google/genai";
import { Request, Response, Router } from "express";
import { env } from "../../config/env.js";

const router= Router()

router.post('/', async (req:Request, res:Response) => {
    const ai = new GoogleGenAI({ apiKey: env.Gemini_API_Key });

    try {
        const { message, previousInteractionId } = req.body;

        if (!message) {
            return res.status(400).json({
                error: "Message is required"
            });
        }

        const interaction = await ai.interactions.create({
            model: "gemma-4-26b-a4b-it",
            input: message,
            ...(previousInteractionId && {
                previous_interaction_id: previousInteractionId
            })
        });


        res.json({
            reply: interaction.output_text,
            interactionId: interaction.id
        });
        return

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Something went wrong"
        });
        return
    }
});


export const chatbotRouter = router;