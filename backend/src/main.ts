import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/database.js";

const port = Number(process.env.PORT) || 3000;

async function startServer() {
    await connectDB();

    const server = app.listen(port, () => {
        console.log(`Server started on port: ${port}`);
    });

    const shutdown = async (signal: string) => {
        console.log(`\n${signal} received, shutting down...`);
        server.close();
        await mongoose.disconnect();
        process.exit(0);
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
