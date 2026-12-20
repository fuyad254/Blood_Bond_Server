import { getFundingCollection, IFunding } from "./funding.model.js";

//create a funding
const postFunding= async(data:IFunding)=>{
const fundingCollection= await getFundingCollection()

const query= {checkoutSessionId:data.checkoutSessionId}
const checkFunding= await fundingCollection.findOne(query)
if(checkFunding){
    // console.log(checkFunding);
    return {susess: false, status:500}
}
    const result= await fundingCollection.insertOne(data)

    return result
}

//get all funding data
const getFunding=async()=>{
    const fundingCollection= await getFundingCollection()
    const data= await fundingCollection.find().toArray()

    const pipeline = [
    {
        $group: {
            _id: "Total Amount",
            totalAmount: { $sum: "$amount" }
        }
    }
];

const totalAmount = await fundingCollection.aggregate(pipeline).toArray();

    return {data, totalAmount}
}

export default {postFunding, getFunding}