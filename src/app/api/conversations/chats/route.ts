
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  try {
    // 1. Authenticate user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get user's conversations
    const conversations = await prisma.conversation.findMany({
      where: {
        members: {
          some: {
            userId: authUser.id,
            leftAt: null,
          },
        },
      },

      orderBy: {
        updatedAt: "desc",
      },

      select: {
        id: true,
        type: true,
        name: true,
        description: true,
        imageUrl: true,
        isClosed: true,
        createdAt: true,
        updatedAt: true,

        members: {
          where: {
            leftAt: null,
          },

          select: {
            userId: true,
            role: true,

            user: {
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
            },
          },
        },

        messages: {
          where: {
            deletedAt: null,
          },

          orderBy: {
            createdAt: "desc",
          },

          take: 1,

          select: {
            id: true,
            content: true,
            type: true,
            createdAt: true,

            sender: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    // 3. Return conversations
    const formattedConversations = conversations.map((conversation) => {
      return {
        ...conversation,
        lastMessage: conversation.messages[0] || null,
        messages: undefined,
      };
    });

    return Response.json(
      {
        message: "Conversations retrieved successfully",
        conversations: formattedConversations,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get conversations error:", error);

    return Response.json(
      { message: "Unable to retrieve conversations" },
      { status: 500 }
    );
  }
}