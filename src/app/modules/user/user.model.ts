import connetDB from "../../config/db.js";

export interface IUser{
    name:string;
    age:number
}

export const getUserCollection= async()=>{
    const db= await connetDB()
    
    const userCollection= db.collection('user')
    return userCollection
}