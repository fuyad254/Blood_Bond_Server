import connetDB from "../../config/db.js";

export interface IDonation {
    name: string
    bloodGroup: string
}

export const getDonationCollection= async()=>{
    const db= await connetDB()

    const donationCollection= db.collection('donation')
    return donationCollection
}