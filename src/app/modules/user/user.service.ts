import { ObjectId } from "mongodb";
import { getUserCollection, IUser } from "./user.model.js";

const userData= async()=>{
    const userCollection= await getUserCollection()
    const result= await userCollection.find().toArray()
    return result
}

interface  IuserUpdate{
    role: "admin"| "volunteer| donot "
}
interface IUserStatus {
    status: "active" | "blocked";
}

const updateUser= async(id:string, query : IuserUpdate | IUserStatus)=>{
    const filter= {_id: new ObjectId(id)}
    const update= {$set: query}
    const userCollection= await getUserCollection()
    const result= await userCollection.updateOne(filter, update)
    return result
}

//get donor count
const countDonor= async()=>{
    const userCollection= await getUserCollection()
    const query= {role:"donor"}
    const result= await userCollection.countDocuments(query)
    return {count: result}
}


export default {userData, updateUser,countDonor}