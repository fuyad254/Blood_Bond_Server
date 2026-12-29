import { Router } from "express";
import userController from "./user.controller.js";
import { verifyAdmin, verifyAdminOrVolunteer, verifyToken } from "../../middlewares/auth.middleware.js";

const router= Router();

router.get('/',verifyToken,verifyAdmin, userController.getResult )

router.patch('/role/status/:id',verifyToken,verifyAdmin, userController.updateUserRoleOrStatus )

//get donor count
router.get('/donor/count',verifyToken, verifyAdminOrVolunteer, userController.getDonorCount)

export const userRouter =router