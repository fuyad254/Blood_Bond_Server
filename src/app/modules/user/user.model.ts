import connetDB from "../../config/db.js";

import { ObjectId } from "mongodb";

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export interface IUser {
  _id?: ObjectId | string;
  name: string;
  email: string;
  image: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: UserRole; 
  status: UserStatus; 
  createdAt: Date | string;
  updatedAt: Date | string;
}

export const getUserCollection= async()=>{
    const db= await connetDB()
    
    const userCollection= db.collection('user')
    return userCollection
}