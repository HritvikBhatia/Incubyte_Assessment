import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import type { UserRole } from "../models/User.js";

export interface TokenPayload {
    sub: string;
    email: string;
    role: UserRole;
}

/**
 * The secret is read lazily so that tests (and dotenv) can set
 * process.env.JWT_SECRET before the first token is signed or verified.
 */
function getSecret(): string {
    return process.env.JWT_SECRET ?? "dev-secret-change-me";
}

export function signToken(payload: TokenPayload): string {
    const options: SignOptions = { expiresIn: "7d" };
    return jwt.sign(payload, getSecret(), options);
}

export function verifyToken(token: string): TokenPayload {
    const decoded = jwt.verify(token, getSecret());

    if (
        typeof decoded !== "object" ||
        decoded === null ||
        typeof decoded.sub !== "string" ||
        typeof decoded.email !== "string" ||
        (decoded.role !== "user" && decoded.role !== "admin")
    ) {
        throw new Error("Malformed token payload");
    }

    return {
        sub: decoded.sub,
        email: decoded.email,
        role: decoded.role,
    };
}
