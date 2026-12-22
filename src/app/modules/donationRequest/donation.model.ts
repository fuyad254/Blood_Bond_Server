import connetDB from "../../config/db.js";

import { ObjectId } from "mongodb";
import { BloodGroup } from "../user/user.model.js";

export type IDonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface IDonation {
  _id?: ObjectId;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string; 
  donationTime: string; 
  requestMessage: string;
  status: IDonationStatus; 
  donorName: string ;
  donorEmail: string ;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface IQuery {
    bloodGroup?: string;
    recipientDistrict?: string;
    recipientUpazila?: string;
}

export const getDonationCollection= async()=>{
    const db= await connetDB()

    const donationCollection= db.collection('donation')
    return donationCollection
}