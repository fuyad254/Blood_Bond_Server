import { Request, Response } from "express";
import donationService from "./donation.service.js";
import { IQuery } from "./donation.model.js";
import { Filter } from "mongodb";

//create a donotion request
const createDonationRequest= async(req:Request, res:Response)=>{
    const donationData= await req.body;
    const result = await donationService.postDonationRequest(donationData)
    res.send(result)
}

//get won created donation request
const getUserCreatedRequest= async(req:Request, res:Response)=>{
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string, 15) || 15);
    const {id}= req.params as { id: string };
    const result= await donationService.getRequestForUser(id, page, limit)
    res.send(result);
}

//get all donation request
const getAllCreatedRequest= async(req:Request, res:Response)=>{
    // Read pagination inputs from query params; default to page 1, 10 items per page.
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string, 15) || 15);
    const result= await donationService.getAllRequest(page, limit)
    res.send(result);
}


//get pending donation request
const getPendingCreatedRequest= async(req:Request, res:Response)=>{
       const query: Filter<IQuery> = { status: "pending"};

    if (req.query.bloodGroup) {
        query.bloodGroup = req.query.bloodGroup as string;
    }

    if (req.query.district) {
        query.recipientDistrict = req.query.district as string;
    }

    if (req.query.upazila) {
        query.recipientUpazila = req.query.upazila as string;
    }

    const result = await donationService.getPendingRequest(query);

    res.send(result);
};

//update a donation status
const updateDonationStatus= async(req:Request, res:Response)=>{
    const {id}= req.params as { id: string };
    const updateData= req.body
    const result= await donationService.updateDonationStatusData(id,updateData)
    res.send(result)
}

//edit a donation request
const editDonationRequest= async (req:Request, res:Response)=>{
    const {id}= req.params as { id: string };
    const updateData= req.body
    const result = await donationService.updateDonationRequestData(id, updateData)
    res.send(result)
}

//delete a donation request
const deleteDonationResuest = async (req:Request, res:Response)=>{
    const {id}= req.params as { id: string };
    const result= await donationService.deleteDonationRequestData(id)
    res.send(result)
}

//get donation recent  3 data for donor
const getUserCreatedRequestRecent= async(req:Request, res:Response)=>{
    const {id}= req.params as { id: string };
    const result= await donationService.getRequestForUserRecent(id)
    res.send(result);
}

//get all donation from recest 3 data
const getDonationRequestRecent= async(req:Request, res:Response)=>{
    const result= await donationService.getRecentDonationRequest()
    res.send(result);
}

//get donation count
const getDonationRequestCount= async(req:Request, res:Response)=>{
    const result= await donationService.getDonationTotalCount()
    res.send(result);
}

export default {createDonationRequest, getUserCreatedRequest, updateDonationStatus, editDonationRequest, deleteDonationResuest,getAllCreatedRequest,getPendingCreatedRequest,getUserCreatedRequestRecent,getDonationRequestRecent,getDonationRequestCount}