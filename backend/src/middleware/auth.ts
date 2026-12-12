import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/errors.js";
import { verifyToken } from "../utils/jwt.js";

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        next(new HttpError(401, "Authentication required"));
        return;
    }

    const token = header.slice("Bearer ".length).trim();

    try {
        const payload = verifyToken(token);
        req.user = { id: payload.sub, email: payload.email, role: payload.role };
        next();
    } catch {
        next(new HttpError(401, "Invalid or expired token"));
    }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
    if (req.user?.role !== "admin") {
        next(new HttpError(403, "Admin access required"));
        return;
    }
    next();
}
