import { Router } from "express";
import donationController from "./donation.controller.js";
import { verifyAdmin, verifyAdminOrVolunteer, verifyDonor, verifyToken, verifyVolunteer } from "../../middlewares/auth.middleware.js";


const router = Router()

//create a donotion request
router.post('/request',verifyToken, donationController.createDonationRequest)
//get won created donation request
router.get('/user/:id', verifyToken, verifyDonor, donationController.getUserCreatedRequest)
//get all donation request
router.get('/all/request',verifyToken, verifyAdminOrVolunteer, donationController.getAllCreatedRequest)
//get pending request for public
router.get('/request/pending', donationController.getPendingCreatedRequest)
//update a donation status
router.patch('/update/status/:id',verifyToken, donationController.updateDonationStatus)
//edit a donation request
router.patch('/update/:id',verifyToken, donationController.editDonationRequest)
//delete a donation request
router.delete('/delete/:id',verifyToken, donationController.deleteDonationResuest)
//get donation recent  3 data for donor
router.get('/user/recent/:id',verifyToken,verifyDonor, donationController.getUserCreatedRequestRecent)
//get all donation from recest 3 data
router.get('/recent',verifyToken, verifyAdminOrVolunteer, donationController.getDonationRequestRecent)
//get total donation count
router.get('/count', donationController.getDonationRequestCount)




export const donationRouter= router;