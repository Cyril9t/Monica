
import { Prisma } from "@/generated/prisma/client";
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { messageSchema } from "@/lib/zod/schema";



type RouteContext = {
  params: Promise<{
    conversationId: string;
  }>;
};

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get conversation ID
    const { conversationId } = await params;

    // 3. Validate request body
    const body = await request.json();
    const validation = messageSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        {
          message: "Invalid message content",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 4. Check if conversation exists
    const conversation = await prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
      select: {
        id: true,
        type: true,
        isClosed: true,
      },
    });

    if (!conversation) {
      return Response.json(
        { message: "Conversation not found" },
        { status: 404 }
      );
    }

    // 5. Check active membership
    const membership = await prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: authUser.id,
        leftAt: null,
      },
    });

    if (!membership) {
      return Response.json(
        { message: "You are not an active member of this conversation" },
        { status: 403 }
      );
    }

    // 6. Prevent messaging in closed groups
    if (conversation.type === "GROUP" && conversation.isClosed) {
      return Response.json(
        { message: "This group is closed" },
        { status: 403 }
      );
    }

    // 7. Create message and update conversation
    const message = await prisma.$transaction(async (tx) => {
      const newMessage = await tx.message.create({
        data: {
          conversationId,
          senderId: authUser.id,
          content: validation.data.content,
          type: "TEXT",
          

        },
        select: {
          id: true,
          conversationId: true,
          senderId: true,
          content: true,
          type: true,
          createdAt: true,
          
        },
      });

      await tx.conversation.update({
        where: {
          id: conversationId,
        },
        data: {
          updatedAt: new Date(),
        },
      });

      return newMessage;
    });

    return Response.json(
      {
        message: "Message sent successfully",
        data: message,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Send message error:", error);

    return Response.json(
      { message: "Unable to send message" },
      { status: 500 }
    );
  }
}





// GET message




export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get conversation ID
    const { conversationId } = await params;

    // 3. Check active membership
    const membership = await prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: authUser.id,
        status: "ACTIVE",
      },
      select: {
        clearedAt: true,
      },
    });

    if (!membership) {
      return Response.json(
        { message: "Conversation not found or access denied" },
        { status: 404 }
      );
    }

    // 4. Prepare message filter
    const messageFilter: Prisma.MessageWhereInput = {
      conversationId,
      deletedAt: null,
    };

    if (membership.clearedAt) {
      messageFilter.createdAt = {
        gt: membership.clearedAt,
      };
    }

    // 5. Retrieve messages
    const messages = await prisma.message.findMany({
      where: messageFilter,

      orderBy: {
        createdAt: "asc",
      },

      select: {
        id: true,
        conversationId: true,
        senderId: true,
        content: true,
        type: true,
        createdAt: true,
        updatedAt: true,
        editedAt: true,

        sender: {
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

        attachments: true,

        // Only the sender can retrieve receipts for their messages
        receipts: {
          where: {
            message: {
              senderId: authUser.id,
            },
          },

          select: {
            userId: true,
            deliveredAt: true,
            readAt: true,
            user: {
              select: {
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
      },
    });

    // 6. Get membership dates for this conversation
    const members = await prisma.conversationMember.findMany({
      where: {
        conversationId,
      },
      select: {
        userId: true,
        joinedAt: true,
      },
    });

    const joinedAtMap = new Map(
      members.map((member) => [
        member.userId,
        member.joinedAt,
      ])
    );

    // 7. Apply group receipt visibility rule
    const conversation = await prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
      select: {
        type: true,
      },
    });

    const filteredMessages = messages.map((message) => ({
      ...message,

      receipts: message.receipts.filter((receipt) => {
        // Direct conversations: keep sender's receipts
        if (conversation?.type === "DIRECT") {
          return true;
        }

        // Group conversations: only count receipts
        // for members who joined before the message was sent
        const joinedAt = joinedAtMap.get(receipt.userId);

        return joinedAt !== undefined &&
          joinedAt <= message.createdAt;
      }),
    }));

    // 8. Return messages
    return Response.json(
      {
        message: "Messages retrieved successfully",
        messages: filteredMessages,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Get messages error:", error);

    return Response.json(
      { message: "Unable to retrieve messages" },
      { status: 500 }
    );
  }
}






export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get conversation ID
    const { conversationId } = await params;

    // 3. Find active membership
    const membership = await prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: authUser.id,
        status: "ACTIVE",
      },
    });

    if (!membership) {
      return Response.json(
        { message: "Conversation not found or access denied" },
        { status: 404 }
      );
    }

    // 4. Update clearedAt
    await prisma.conversationMember.update({
      where: {
        id: membership.id,
      },
      data: {
        clearedAt: new Date(),
      },
    });

    return Response.json(
      {
        message: "Chat cleared successfully",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Clear chat error:", error);

    return Response.json(
      { message: "Unable to clear chat" },
      { status: 500 }
    );
  }
}
