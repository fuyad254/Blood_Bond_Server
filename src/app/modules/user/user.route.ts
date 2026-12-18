import { Router } from "express";
import userController from "./user.controller.js";

const router= Router();

router.post('/', userController.getResult )

export const userRouter =router