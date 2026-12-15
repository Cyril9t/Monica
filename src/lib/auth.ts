import { verify, type JwtPayload } from "jsonwebtoken";
import { prisma } from "@/lib/db/prisma";
import { accessClaimsSchema } from "@/lib/zod/schema";

export type AuthenticatedUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
};

/** Returns null for authentication failures; configuration and database errors propagate. */
export async function authenticateRequest(
  request: Request,
): Promise<AuthenticatedUser | null> {
  const authorization = request.headers.get("authorization");
  const bearerMatch = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!bearerMatch) {
    return null;
  }

  const accessTokenSecret = process.env.JWT_ACCESS_SECRET;
  if (!accessTokenSecret) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }

  let decoded: string | JwtPayload;
  
  try {
    decoded = verify(bearerMatch[1], accessTokenSecret, { algorithms: ["HS256"] });
  } catch {
    return null;
  }

  const claims = accessClaimsSchema.safeParse(decoded);
  if (!claims.success) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.data.sub },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      isVerified: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return user;
}
