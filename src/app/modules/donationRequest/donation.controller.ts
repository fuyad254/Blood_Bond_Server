import { Request, Response } from "express";
import donationService from "./donation.service.js";

const createDonationRequest= async(req:Request, res:Response)=>{
    const donationData= await req.body;
    const result = await donationService.postDonationRequest(donationData)
    res.send(result)
}

export default {createDonationRequest}