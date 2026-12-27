import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db/prisma";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  try {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      const storedToken = await prisma.refreshToken.findUnique({
        where: { tokenHash },
        select: { id: true, revokedAt: true },
      });

      if (storedToken && storedToken.revokedAt === null) {
        await prisma.refreshToken.updateMany({
          where: { id: storedToken.id, tokenHash, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
    }

    cookieStore.set("accessToken", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });
    cookieStore.set("refreshToken", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });

    const responseBody = { message: "You have been logged out." };
    console.log("Logout server response:", responseBody);
    return Response.json(responseBody, { status: 200 });
  } catch (error) {
    console.error("Logout error:", error);
    cookieStore.set("accessToken", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });
    cookieStore.set("refreshToken", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });

    const responseBody = { message: "Unable to log out" };
    console.log("Logout server response:", responseBody);
    return Response.json(responseBody, { status: 500 });
  }
}
