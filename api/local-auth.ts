import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb } from "./queries/connection";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";
import type { User } from "@db/schema";

const JWT_SECRET = process.env.LOCAL_AUTH_SECRET || "eduflow-local-secret-key-2026";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: User): string {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function verifyLocalToken(token: string): Promise<User | undefined> {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, { clockTolerance: 60 }) as {
      id: number;
      email: string;
      role: string;
      name: string;
    };

    const db = getDb();
    const user = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
    return user[0] || undefined;
  } catch {
    return undefined;
  }
}
