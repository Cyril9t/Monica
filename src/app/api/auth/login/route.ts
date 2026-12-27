import { createHash, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { sign } from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/zod/schema"; 

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
const REFRESH_TOKEN_TTL = "7d";
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;


function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { message: "Invalid login details", errors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const accessTokenSecret = process.env.JWT_ACCESS_SECRET;
  const refreshTokenSecret = process.env.JWT_REFRESH_SECRET;

  if (!accessTokenSecret || !refreshTokenSecret) {
    return Response.json({ message: "Authentication is not configured" }, { status: 500 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        passwordHash: true,
      },
    });

    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return Response.json({ message: "Invalid email or password" }, { status: 401 });
    }

    if (!user.isActive) {
      return Response.json({ message: "This account is inactive" }, { status: 403 });
    }

    const accessToken = sign({ sub: user.id, type: "access" }, accessTokenSecret, {
      expiresIn: ACCESS_TOKEN_TTL,
    });
    const refreshToken = sign(
      { sub: user.id, type: "refresh", jti: randomUUID() },
      refreshTokenSecret,
      {
        expiresIn: REFRESH_TOKEN_TTL,
      },
    );
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

    // Store a new refresh token row per login so each device keeps its own session.
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: refreshExpiresAt,
      },
    });

    const cookieStore = await cookies();
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
    };
    cookieStore.set("accessToken", accessToken, {
      ...cookieOptions,
      expires: new Date(Date.now() + ACCESS_TOKEN_TTL_MS),
    });
    cookieStore.set("refreshToken", refreshToken, {
      ...cookieOptions,
      expires: refreshExpiresAt,
    });

    const safeUser = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isVerified: user.isVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    return Response.json({ user: safeUser }, { status: 200 });
  } catch(error) {
     console.error("Login error:", error);

  return Response.json(
    { message: "Unable to log in" },
    { status: 500 }
  );
    
  }
}
