import mongoose from "mongoose";

export async function connectDB(uri: string | undefined = process.env.MONGODB_URI) {
    if (!uri) {
        throw new Error("MONGODB_URI is not set. Add it to your environment or .env file.");
    }

    await mongoose.connect(uri);
    console.log("MongoDB connected");
}
