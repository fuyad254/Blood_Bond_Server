import { Router } from "express";
import donationController from "./donation.controller.js";


const router = Router()

//create a donotion request
router.post('/request', donationController.createDonationRequest)
//get won created donation request
router.get('/user/:id', donationController.getUserCreatedRequest)
//get all donation request
router.get('/all/request', donationController.getAllCreatedRequest)
//get pending request for public
router.get('/request/pending', donationController.getPendingCreatedRequest)
//update a donation status
router.patch('/update/status/:id', donationController.updateDonationStatus)
//edit a donation request
router.patch('/update/:id', donationController.editDonationRequest)
//delete a donation request
router.delete('/delete/:id', donationController.deleteDonationResuest)



export const donationRouter= router;