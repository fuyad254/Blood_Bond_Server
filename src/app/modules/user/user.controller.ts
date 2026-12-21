import { Request, Response } from "express";
import userService from "./user.service.js";

const getResult= async(req :Request,res:Response)=>{

    const data = await userService.userData()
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