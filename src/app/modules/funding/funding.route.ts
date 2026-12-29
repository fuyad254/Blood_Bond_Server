import { Router } from "express";
import fundingController from "./funding.controller.js";
import { verifyToken } from "../../middlewares/auth.middleware.js";

const router = Router()

//create a funding
router.post('/new',verifyToken, fundingController.createFunding)
//get all funding data
router.get('/',verifyToken, fundingController.getFundingData)
//get total funding amount
router.get('/total',verifyToken, fundingController.getTotalFunding)

export const fundingRouter= router;