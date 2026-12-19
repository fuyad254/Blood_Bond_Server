import { Router } from "express";
import donationController from "./donation.controller.js";


const router = Router()

//create a donotion request
router.post('/request', donationController.createDonationRequest)
//get won created donation request
router.get('/user/:id', donationController.getUserCreatedRequest)
//update a donation status
router.patch('/update/status/:id', donationController.updateDonationStatus)

export const donationRouter= router;