import { getDonationCollection, IDonation } from "./donation.model.js";

const postDonationRequest= async(data:IDonation)=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.insertOne(data)
    return result
}

export default {postDonationRequest}