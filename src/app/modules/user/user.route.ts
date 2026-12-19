import { Router } from "express";
import userController from "./user.controller.js";

const router= Router();

router.get('/', userController.getResult )

router.patch('/role/status/:id', userController.updateUserRoleOrStatus )

export const userRouter =router