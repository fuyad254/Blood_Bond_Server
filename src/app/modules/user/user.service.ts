import { ObjectId } from "mongodb";
import { getUserCollection, IUser } from "./user.model.js";

const userData= async()=>{
    const userCollection= await getUserCollection()
    const result= await userCollection.find().toArray()
    return result
}

interface  IuserUpdate{
    role: "admin"| "Volunteer "
}
interface IUserStatus {
    isBlocked: true | false
}

const updateUser= async(id:string, query : IuserUpdate | IUserStatus)=>{
    const filter= {_id: new ObjectId(id)}
    const update= {$set: query}
    const userCollection= await getUserCollection()
    const result= await userCollection.updateOne(filter, update)
    return result
}
export default {userData, updateUser}