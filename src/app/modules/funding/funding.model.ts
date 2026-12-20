import connetDB from "../../config/db.js";


export interface IFunding {
  userName: string | null | undefined;
  userEmail: string;
  amount: number; 
  currency: "usd";
  paymentProvider: "stripe";
  paymentIntentId: string | null;
  checkoutSessionId?: string;
  paymentStatus: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}


export const getFundingCollection= async()=>{
    const db= await connetDB()

    const fundingCollection= db.collection('funding')
    return fundingCollection
}