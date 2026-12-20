import { Router } from "express";
import fundingController from "./funding.controller.js";

const router = Router()

//create a funding
router.post('/new', fundingController.createFunding)
//get all funding data
router.get('/', fundingController.getFundingData)

export const fundingRouter= router;