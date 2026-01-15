import { Request, Response, NextFunction } from "express";
import { User, type IUser } from "../shared/schema";
import crypto from "crypto";
import bcrypt from "bcryptjs";

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            userId?: string;
            user?: IUser;
        }
    }
}

// Secure password hashing using bcrypt
export function hashPassword(password: string): string {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
}

export function verifyPassword(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
}

// JWT token generation (AccessToken: 1 hour)
export function generateToken(userId: string): string {
    const payload = JSON.stringify({ userId, exp: Date.now() + 60 * 60 * 1000, type: 'access' }); // 1 hour
    const signature = crypto
        .createHmac("sha256", process.env.JWT_SECRET || "fallback-secret")
        .update(payload)
        .digest("hex");

    return Buffer.from(JSON.stringify({ payload, signature })).toString("base64");
}

// Refresh Token generation (30 days)
export function generateRefreshToken(userId: string): string {
    const payload = JSON.stringify({ userId, exp: Date.now() + 30 * 24 * 60 * 60 * 1000, type: 'refresh' }); // 30 days
    const signature = crypto
        .createHmac("sha256", (process.env.JWT_SECRET || "fallback-secret") + "-refresh")
        .update(payload)
        .digest("hex");

    return Buffer.from(JSON.stringify({ payload, signature })).toString("base64");
}

export function verifyToken(token: string): { userId: string } | null {
    try {
        const decoded = JSON.parse(Buffer.from(token, "base64").toString());
        const { payload, signature } = decoded;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.JWT_SECRET || "fallback-secret")
            .update(payload)
            .digest("hex");

        if (signature !== expectedSignature) return null;

        const data = JSON.parse(payload);
        if (data.exp < Date.now() || data.type !== 'access') return null;

        return { userId: data.userId };
    } catch {
        return null;
    }
}

export function verifyRefreshToken(token: string): { userId: string } | null {
    try {
        const decoded = JSON.parse(Buffer.from(token, "base64").toString());
        const { payload, signature } = decoded;

        const expectedSignature = crypto
            .createHmac("sha256", (process.env.JWT_SECRET || "fallback-secret") + "-refresh")
            .update(payload)
            .digest("hex");

        if (signature !== expectedSignature) return null;

        const data = JSON.parse(payload);
        if (data.exp < Date.now() || data.type !== 'refresh') return null;

        return { userId: data.userId };
    } catch {
        return null;
    }
}

// Authentication middleware
export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }

    console.log("[AUTH] Request authenticated for userId:", decoded.userId);
    // User will be attached in the route handler after fetching from DB
    (req as any).userId = decoded.userId;
    next();
}

// Admin middleware
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const userId = (req as any).userId;

    if (!userId) {
        return res.status(401).json({ message: "Authentication required" });
    }

    try {
        const user = await User.findById(userId);
        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Admin access required" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
}
