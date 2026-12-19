import { Router } from "express";
import { userRouter } from "../modules/user/user.route.js";
import { donationRouter } from "../modules/donationRequest/donation.route.js";

const router= Router()

router.use('/user', userRouter)
router.use('/donation', donationRouter)

router.get('/',(req,res)=>{
    res.send("this is redy")
})

export default router