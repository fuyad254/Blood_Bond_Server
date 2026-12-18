import { Router } from "express";
import { userRouter } from "../modules/user/user.route.js";

const router= Router()

router.use('/user', userRouter)

router.get('/',(req,res)=>{
    res.send("this is redy")
})

export default router