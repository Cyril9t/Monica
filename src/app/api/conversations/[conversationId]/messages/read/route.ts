
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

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

    // 3. Check active membership
    const membership = await prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: authUser.id,
        status: "ACTIVE",
      },
      select: {
        id: true,
        clearedAt: true,
      },
    });

    if (!membership) {
      return Response.json(
        { message: "Conversation not found or access denied" },
        { status: 404 }
      );
    }

    // 4. Find messages the user can read
    const messages = await prisma.message.findMany({
      where: {
        conversationId,
        senderId: {
          not: authUser.id,
        },
        deletedAt: null,
        ...(membership.clearedAt
          ? {
              createdAt: {
                gt: membership.clearedAt,
              },
            }
          : {}),
      },
      select: {
        id: true,
      },
    });

    if (messages.length === 0) {
      return Response.json(
        { message: "No messages to mark as read" },
        { status: 200 }
      );
    }

    const messageIds = messages.map((message) => message.id);
    const now = new Date();

    // 5. Create missing receipts and update existing ones
    await prisma.$transaction(async (tx) => {
      await tx.messageReceipt.createMany({
        data: messageIds.map((messageId) => ({
          messageId,
          userId: authUser.id,
          deliveredAt: now,
          readAt: now,
        })),
        skipDuplicates: true,
      });

      // Ensure existing receipts have a delivery timestamp
      await tx.messageReceipt.updateMany({
        where: {
          messageId: {
            in: messageIds,
          },
          userId: authUser.id,
          deliveredAt: null,
        },
        data: {
          deliveredAt: now,
        },
      });

      // Mark existing unread receipts as read
      await tx.messageReceipt.updateMany({
        where: {
          messageId: {
            in: messageIds,
          },
          userId: authUser.id,
          readAt: null,
        },
        data: {
          readAt: now,
        },
      });
    });

    return Response.json(
      {
        message: "Messages marked as read successfully",
        count: messageIds.length,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Read receipt error:", error);

    return Response.json(
      { message: "Unable to mark messages as read" },
      { status: 500 }
    );
  }
}
