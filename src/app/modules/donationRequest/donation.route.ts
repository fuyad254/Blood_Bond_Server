import { Router } from "express";
import donationController from "./donation.controller.js";


const router = Router()

router.post('/request', donationController.createDonationRequest)

export const donationRouter= router;