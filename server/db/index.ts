import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables first
dotenv.config();

// Use environment variable for database URL
const databaseUrl = process.env.DATABASE_URL || process.env.MONGODB_URI;

if (!databaseUrl) {
    throw new Error("DATABASE_URL or MONGODB_URI environment variable is not set");
}

// Connect to MongoDB
export async function connectDB() {
    try {
        await mongoose.connect(databaseUrl as string);
        console.log("✅ Connected to MongoDB");
    } catch (error) {
        console.error("❌ MongoDB connection error:", error);
        process.exit(1);
    }
}

// Disconnect from MongoDB (useful for testing)
export async function disconnectDB() {
    await mongoose.disconnect();
}

export { mongoose };
