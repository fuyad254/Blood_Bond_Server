import { Filter, ObjectId } from "mongodb";
import { getDonationCollection, IDonation, IDonationStatus, IQuery } from "./donation.model.js";

//create a donotion request
const postDonationRequest= async(data:IDonation)=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.insertOne(data)
    return result
}

//get won created donation request
const getRequestForUser=async(email: string, page: number, limit: number)=>{
    const donationCollection= await getDonationCollection()
    const skip = (page - 1) * limit; // offset for the requested page

    const query= {requesterEmail: email}
    const [data, total] = await Promise.all([
        donationCollection.find(query).skip(skip).limit(limit).toArray(),
        donationCollection.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit); // total pages needed to show all data

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages,
        },
    };
}

//get won created donation request recent
const getRequestForUserRecent=async(email: string)=>{
    const donationCollection= await getDonationCollection()
    const query= {requesterEmail: email}
    const result= await donationCollection.find(query).sort({createdAt:-1}).limit(3).toArray()
    return result
}

//get all donation from recest 3 data
const getRecentDonationRequest=async()=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.find().sort({createdAt:-1}).limit(3).toArray()
    return result
}

//get total donation count
const getDonationTotalCount=async()=>{
    const donationCollection= await getDonationCollection()
    const result= await donationCollection.countDocuments()
    return {count: result}
}

//get all created donation request
const getAllRequest=async(page: number, limit: number)=>{
    const donationCollection= await getDonationCollection()
    const skip = (page - 1) * limit; // offset for the requested page
    const query = {};

    // Fetch page data and total count in parallel (same query keeps pagination math correct).
    const [data, total] = await Promise.all([
        donationCollection.find(query).skip(skip).limit(limit).toArray(),
        donationCollection.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit); // total pages needed to show all data

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages,
        },
    };
}

//get pending created donation request
const getPendingRequest=async(query:Filter<IQuery>)=>{
    
    // console.log(query.bloodGroup);
    const donationCollection= await getDonationCollection()
    // const query= {status: "pending"}
    // console.log("hi");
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

export default {postDonationRequest, getRequestForUser, updateDonationStatusData, updateDonationRequestData, deleteDonationRequestData, getAllRequest,getPendingRequest,getRequestForUserRecent,getRecentDonationRequest,getDonationTotalCount}