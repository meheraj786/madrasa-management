import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { AUTH_COOKIE } from "../modules/auth/auth.controller.js";

declare global {
  namespace Express {
    interface Request {
      adminId?: string;
    }
  }
}

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) {
    res
      .status(401)
      .json({ success: false, message: "Authentication required" });
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    if (typeof payload.sub !== "string")
      throw new Error("Invalid token subject");
    req.adminId = payload.sub;
    next();
  } catch {
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired session" });
  }
};
