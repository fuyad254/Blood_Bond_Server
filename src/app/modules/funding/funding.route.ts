import { Router } from "express";
import fundingController from "./funding.controller.js";

const router = Router()

//create a funding
router.post('/new', fundingController.createFunding)
//get all funding data
router.get('/', fundingController.getFundingData)
//get total funding amount
router.get('/total', fundingController.getTotalFunding)

export const fundingRouter= router;