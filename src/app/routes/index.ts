import { Router } from "express";
import { userRouter } from "../modules/user/user.route.js";
import { donationRouter } from "../modules/donationRequest/donation.route.js";
import { fundingRouter } from "../modules/funding/funding.route.js";

const router= Router()

router.use('/user', userRouter)
router.use('/donation', donationRouter)
router.use('/funding', fundingRouter)

router.get('/',(req,res)=>{
    res.send("this is redy")
})

export default router