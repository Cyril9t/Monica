import { createHash, randomUUID } from "node:crypto";
import { sign, verify, type JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";
import { refreshClaimsSchema } from "@/lib/zod/schema";
import { prisma } from "@/lib/db/prisma";

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";
const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function unauthorized() {
  return Response.json({ message: "Invalid or expired refresh token" }, { status: 401 });
}

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) {
    return unauthorized();
  }

  const refreshTokenSecret = process.env.JWT_REFRESH_SECRET;
  const accessTokenSecret = process.env.JWT_ACCESS_SECRET;

  if (!refreshTokenSecret || !accessTokenSecret) {
    return Response.json({ message: "Authentication is not configured" }, { status: 500 });
  }

  let decoded: string | JwtPayload;
  try {
    decoded = verify(refreshToken, refreshTokenSecret, { algorithms: ["HS256"] });
  } catch {
    return unauthorized();
  }

  const claims = refreshClaimsSchema.safeParse(decoded);
  if (!claims.success) {
    return unauthorized();
  }

  const { sub: userId } = claims.data;

  const tokenHash = hashToken(refreshToken);
  const now = new Date();

  try {
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, revokedAt: true },
    });

    if (
      !storedToken ||
      storedToken.userId !== userId ||
      storedToken.revokedAt !== null ||
      storedToken.expiresAt <= now
    ) {
      return unauthorized();
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return unauthorized();
    }

    const newRefreshToken = sign(
      { sub: user.id, type: "refresh", jti: randomUUID() },
      refreshTokenSecret,
      { expiresIn: REFRESH_TOKEN_TTL },
    );
    const accessToken = sign({ sub: user.id, type: "access" }, accessTokenSecret, {
      expiresIn: ACCESS_TOKEN_TTL,
    });
    const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);


    const rotated = await prisma.$transaction(async (transaction) => {
      const revokeResult = await transaction.refreshToken.updateMany({
        where: { id: storedToken.id, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now },
      });

      if (revokeResult.count !== 1) {
        return false;
      }

      await transaction.refreshToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(newRefreshToken),
          expiresAt: refreshExpiresAt,
        },
      });

      return true;
    });

    if (!rotated) {
      return unauthorized();
    }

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
    cookieStore.set("refreshToken", newRefreshToken, {
      ...cookieOptions,
      expires: refreshExpiresAt,
    });

    return Response.json({ message: "Session refreshed" }, { status: 200 });
  } catch (error) {
     console.error("Refresh token error:", error);

  return Response.json(
    { message: "Unable to refresh session" },
    { status: 500 }
  );
  }
}
