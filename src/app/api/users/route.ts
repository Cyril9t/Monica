import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { userSearchQuerySchema } from "@/lib/zod/schema";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  try {
    const authenticatedUser = await authenticateRequest(request);

    if (!authenticatedUser) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const parsed = userSearchQuerySchema.safeParse({
      search: url.searchParams.get("search"),
      page: url.searchParams.get("page") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });

    if (!parsed.success) {
      return Response.json(
        {
          message: "Invalid user search parameters",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { search, page, limit } = parsed.data;
    const where: Prisma.UserWhereInput = {
      isActive: true,
      id: { not: authenticatedUser.id },
      OR: [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    };
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          profile: { select: { avatarUrl: true } },
        },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }, { id: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return Response.json({
      users: users.map((user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.profile?.avatarUrl ?? null,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("User search error:", error);
    return Response.json({ message: "Unable to search users" }, { status: 500 });
  }
}
