import { Request, Response } from "express";
import userService from "./user.service.js";

const getResult= (req :Request,res:Response)=>{

    const data = userService.userData(req.body)
    res.send("done")
console.log(data);
}

export default {getResult}