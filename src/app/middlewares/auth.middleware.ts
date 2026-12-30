
import { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import connetDB from "../config/db.js";
import { getUserCollection } from "../modules/user/user.model.js";
import type { IUser } from "../modules/user/user.model.js";

type AuthRequest = Request & { user?: IUser };

const getsessionCollection= async()=>{
    const db= await connetDB()

    const sessionCollection= db.collection('session')
    return sessionCollection
}

//check token
export const verifyToken= async(req:AuthRequest, res:Response, next:NextFunction)=>{
    const sessionCollection= await getsessionCollection()
    const userCollection= await getUserCollection()

  const authHeader= req.headers.authorization;
  if(!authHeader){
    res.status(401).send({massage: 'Unauthorized'})
    return
  }

  const token= authHeader.split(' ')[1];

  if(!token){
    res.status(401).send({massage: 'Unauthorized'})
    return
  }

  const sessionQuery= {token}

  const session= await sessionCollection.findOne(sessionQuery)
  if(!session){
    res.status(401).send({massage: 'Unauthorized'})
    return
  }

  const userId= session.userId

  const userQuery= {_id : new ObjectId(userId)}
  const user= await userCollection.findOne(userQuery)

  if(!user){
    res.status(401).send({massage: 'Unauthorized'})
    return
  }
  req.user = user as unknown as IUser
  next()

 }


 //donor role check
  export const verifyDonor= async(req:AuthRequest, res:Response, next:NextFunction)=>{
  const userRole= req.user?.role
  if(userRole!=="donor"){
    res.status(403).send({massage: 'Forbiden'})
    return
  }
  next()
 }


 //volunteer role check
  export const verifyVolunteer= async(req:AuthRequest, res:Response, next:NextFunction)=>{
  const userRole= req.user?.role
  if(userRole!=="volunteer"){
    res.status(403).send({massage: 'Forbiden'})
    return
  }
  next()
 }

 //admin role check
  export const verifyAdmin= async(req:AuthRequest, res:Response, next:NextFunction)=>{
  const userRole= req.user?.role
  if(userRole!=="admin"){
    res.status(403).send({massage: 'Forbiden'})
    return
  }
  next()
 }

 //admin or volunteer role check
  export const verifyAdminOrVolunteer= async(req:AuthRequest, res:Response, next:NextFunction)=>{
  const userRole= req.user?.role
  if(userRole==="donor" ){
    res.status(403).send({massage: 'Forbiden'})
    return
  }
  next()
 }