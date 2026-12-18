import { getUserCollection, IUser } from "./user.model.js";

const userData= async(paylod:IUser)=>{
    const userCollection= await getUserCollection()
    const result= await userCollection.insertOne(paylod)
    return result
}

export default {userData}