
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

type RouteContext = {
  params: Promise<{
    conversationId: string;
    messageId: string;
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

    // 2. Get route parameters
    const { conversationId, messageId } = await params;
      console.log(messageId, " ", conversationId)
    // 3. Check active membership
    const membership = await prisma.conversationMember.findFirst({
      where: {
        conversationId,
        userId: authUser.id,
        status: "ACTIVE",
      },
    });

    if (!membership) {
      return Response.json(
        { message: "You are not an active member of this conversation" },
        { status: 403 }
      );
    }

    
    // 4. Check message
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        conversationId,
        deletedAt: null,
        senderId: {
          not: authUser.id,
        },
      },
      select: {
        id: true,
      },
    });

    if (!message) {
      return Response.json(
        { message: "Message not found" },
        { status: 404 }
      );
    }

    // 5. Create or update delivery receipt
    const receipt = await prisma.messageReceipt.upsert({
      where: {
        messageId_userId: {
          messageId,
          userId: authUser.id,
        },
      },

      create: {
        messageId,
        userId: authUser.id,
        deliveredAt: new Date(),
      },

      update: {
        deliveredAt: new Date(),
      },

      select: {
        messageId: true,
        userId: true,
        deliveredAt: true,
        readAt: true,
      },
    });

    return Response.json(
      {
        message: "Message marked as delivered",
        receipt,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Delivery receipt error:", error);

    return Response.json(
      { message: "Unable to update delivery receipt" },
      { status: 500 }
    );
  }
}
