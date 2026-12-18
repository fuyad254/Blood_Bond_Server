import app from "./app.js";
import connetDB from "./app/config/db.js";



const port= 5000;




const server= app.listen(port, async()=>{

    await connetDB()

  console.log(`Your server is running on the the ${port}`);
}
);