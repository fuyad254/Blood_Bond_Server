import { MongoClient } from 'mongodb';
import { env } from './env.js';

const connetDB= async()=>{

     const mongoClient = new MongoClient(env.DATABASE_URL);
     const db= mongoClient.db("blood_bond")
    
    try {
        await mongoClient.connect();
        console.log("You successfully connected to MongoDB!");
        
    } catch (err) {
        console.dir(err);
    }
    return db
}

export default connetDB;