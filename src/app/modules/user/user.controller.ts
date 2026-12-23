import { Request, Response } from "express";
import userService from "./user.service.js";


//get all user data
const getResult= async(req :Request,res:Response)=>{
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string, 15) || 15);
    console.log(page);
    const data = await userService.userData(page,limit)
    res.send(data)

}

const updateUserRoleOrStatus= async(req :Request,res:Response)=>{
    const {id}= req.params as { id: string };
    const query= req.body
    const data = await userService.updateUser(id , query)
    res.send(data)
}

//get donor count
const getDonorCount= async(req :Request,res:Response)=>{

    const data = await userService.countDonor()
    res.send(data)

}


export default {getResult, updateUserRoleOrStatus,getDonorCount}