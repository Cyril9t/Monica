import { verify, type JwtPayload } from "jsonwebtoken";
import { prisma } from "@/lib/db/prisma";
import { accessClaimsSchema } from "@/lib/zod/schema";

function readCookie(request: Request, name: string): string | undefined {
  const item = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : undefined;
}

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
  const accessToken = readCookie(request, "accessToken");
  if (!accessToken) {
    return null;
  }

  const accessTokenSecret = process.env.JWT_ACCESS_SECRET;
  if (!accessTokenSecret) {
    throw new Error("JWT_ACCESS_SECRET is not configured");
  }

  let decoded: string | JwtPayload;
  
  try {
    decoded = verify(accessToken, accessTokenSecret, { algorithms: ["HS256"] });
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
