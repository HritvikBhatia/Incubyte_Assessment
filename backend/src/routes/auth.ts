import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { HttpError, isDuplicateKeyError } from "../utils/errors.js";
import { signToken } from "../utils/jwt.js";
import { asEmail, asPassword, asString } from "../utils/validate.js";

const router = Router();

router.post("/register", async (req, res) => {
    const body = req.body ?? {};
    const name = asString(body.name, "name");
    const email = asEmail(body.email);
    const password = asPassword(body.password);

    let role: "user" | "admin" = "user";
    if (body.role !== undefined) {
        if (body.role !== "user" && body.role !== "admin") {
            throw new HttpError(400, "role must be either 'user' or 'admin'");
        }
        role = body.role;
    }

    const existing = await User.findOne({ email });
    if (existing) {
        throw new HttpError(409, "An account with that email already exists");
    }

    let user;
    try {
        user = await User.create({ name, email, password, role });
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new HttpError(409, "An account with that email already exists");
        }
        throw error;
    }

    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    res.status(201).json({ token, user });
});

router.post("/login", async (req, res) => {
    const body = req.body ?? {};
    const email = asEmail(body.email);

    if (typeof body.password !== "string" || body.password.length === 0) {
        throw new HttpError(400, "Password is required");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(body.password))) {
        throw new HttpError(401, "Invalid email or password");
    }

    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    res.json({ token, user });
});

router.get("/me", authenticate, async (req, res) => {
    const user = await User.findById(req.user!.id);
    if (!user) {
        throw new HttpError(404, "User not found");
    }
    res.json(user);
});

export default router;
