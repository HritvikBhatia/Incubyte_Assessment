import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import mongoose from "mongoose";
import bookingRoutes from "./routes/bookings.js";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import { HttpError, isDuplicateKeyError } from "./utils/errors.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
    res.json({ msg: "working" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
        res.status(error.status).json({ message: error.message });
        return;
    }

    if (isDuplicateKeyError(error)) {
        res.status(409).json({ message: "A record with that unique value already exists" });
        return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
        res.status(400).json({ message: error.message });
        return;
    }

    if (error instanceof mongoose.Error.CastError) {
        res.status(400).json({ message: `Invalid value for '${error.path}'` });
        return;
    }

    if (
        error instanceof SyntaxError &&
        (error as { type?: string }).type === "entity.parse.failed"
    ) {
        res.status(400).json({ message: "Invalid JSON body" });
        return;
    }

    console.error(error);
    res.status(500).json({ message: "Internal server error" });
});

export default app;
