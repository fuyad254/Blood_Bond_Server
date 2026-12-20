import { ObjectId } from "mongodb";
import { getDonationCollection, IDonation, IDonationStatus } from "./donation.model.js";

//create a donotion request
const postDonationRequest= async(data:IDonation)=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.insertOne(data)
    return result
}

//get won created donation request
const getRequestForUser=async(email: string)=>{
    const donationCollection= await getDonationCollection()
    const query= {requesterEmail: email}
    const result= await donationCollection.find(query).toArray()
    return result
}

//get all created donation request
const getAllRequest=async()=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.find().toArray()
    return result
}

//get pending created donation request
const getPendingRequest=async()=>{
    const donationCollection= await getDonationCollection()
    const query= {status: "pending"}
    const result= await donationCollection.find(query).toArray()
    return result
}


//update a donation status
const updateDonationStatusData= async(id:string, data:{status: IDonationStatus})=>{
    const donationCollection= await getDonationCollection()
    const filter= {_id: new ObjectId(id)}
    const update= {$set: data}
    const result= await donationCollection.updateOne(filter, update)
    return result
}

//edit a donation request
const updateDonationRequestData= async(id:string, data:IDonation)=>{
    const donationCollection= await getDonationCollection()
    const filter= {_id: new ObjectId(id)}
    const update= {$set: data}
    const result= await donationCollection.updateOne(filter, update)
    return result
}

//delete a donation request
const deleteDonationRequestData= async(id:string)=>{
    const donationCollection= await getDonationCollection()
    const query= {_id: new ObjectId(id)}
    const result= await donationCollection.deleteOne(query)
    return result
}

export default {postDonationRequest, getRequestForUser, updateDonationStatusData, updateDonationRequestData, deleteDonationRequestData, getAllRequest,getPendingRequest}