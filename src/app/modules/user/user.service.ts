import { ObjectId } from "mongodb";
import { getUserCollection, IUser } from "./user.model.js";

//get all user data
const userData= async(page: number, limit: number)=>{
    const userCollection= await getUserCollection()
    const skip = (page - 1) * limit; // offset for the requested page

    const [data, total] = await Promise.all([
        userCollection.find().skip(skip).limit(limit).toArray(),
        userCollection.countDocuments(),
    ]);

    const totalPages = Math.ceil(total / limit); // total pages needed to show all data

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages,
        },
    };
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