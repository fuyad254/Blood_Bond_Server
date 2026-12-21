
import { Request, Response } from "express";
import Stripe from "stripe";
import fundingService from "./funding.service.js";
import { env } from "../../config/env.js";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

// Create a funding
const createFunding = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    // Retrieve Stripe checkout session
    const session = await stripe.checkout.sessions.retrieve(
      sessionId,
    );

    const {
      customer_email,
      payment_status,
      payment_intent,
      amount_total,
      customer_details
    } = session;

    // Check payment status
    if (payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment is not completed",
      });
    }

    // Get payment intent ID
    const paymentIntentId =
      typeof payment_intent === "string"
        ? payment_intent
        : payment_intent?.id || null;

    // Create funding data
    const fundingData = {
      userName: customer_details?.name,
      userEmail: customer_email || "",
      amount: (amount_total || 0) / 100,
      currency: "usd" as const,
      paymentProvider: "stripe" as const,
      paymentIntentId,
      checkoutSessionId: sessionId,
      paymentStatus: payment_status,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    
    // Save funding to database
    const result = await fundingService.postFunding(fundingData);

    return res.send(result)
    
    // return res.status(201).json({
    //   success: true,
    //   message: "Funding created successfully",
    //   data: result,
    // });

  } catch (error) {
    

    return res.status(500).json({
      success: false,
      message: "Failed to create funding",
    });
  }
};


//get all funding data
const getFundingData = async (req: Request, res: Response)=>{
    const result = await fundingService.getFunding()
    res.send(result)
}

//get total funding amount
const getTotalFunding = async (req: Request, res: Response)=>{
    const result = await fundingService.totalFund()
    res.send(result)
}

export default {
  createFunding,
  getFundingData,
  getTotalFunding
};
