import mongoose from "mongoose";
import { DB_URI, PORT } from "../config/config";
import { connectRedis } from "./redis.connection";

async function DBconnection(app: any) {
  try {
    await mongoose.connect(DB_URI);
    await connectRedis();
    console.log("DB Connected");
    app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}!`);
    });
  } catch (error) {
    console.log("DB Connection failed");
    console.log(error);
  }
}

export default DBconnection;
