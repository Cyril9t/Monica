
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  try {
    const authenticatedUser = await authenticateRequest(request);

    if (!authenticatedUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const users = await prisma.user.findMany({
      where: {
        isActive: true || false,
        id: {
          not: authenticatedUser.id,
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        profile: {
          select: {
            avatarUrl: true,
          },
        },
      },
      orderBy: [
        { firstName: "asc" },
        { lastName: "asc" },
      ],
    });

    return Response.json(
      {
        message: "Users retrieved successfully",
        users,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get users error:", error);

    return Response.json(
      { message: "Unable to retrieve users" },
      { status: 500 }
    );
  }
}