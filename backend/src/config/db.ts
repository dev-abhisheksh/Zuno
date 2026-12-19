import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI!)
        console.log(`MongoDB Connected: ${conn.connection.host}`)
    } catch (error) {
        console.log("MongoDB Connection error:", error)
        process.exit(1);
    }
}

export default connectDB;