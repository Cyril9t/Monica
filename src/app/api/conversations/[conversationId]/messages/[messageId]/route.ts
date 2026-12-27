
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { editMessageSchema } from "@/lib/zod/schema";

type RouteContext = {
  params: Promise<{
    conversationId: string;
    messageId: string;
  }>;
};



export async function PATCH(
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

    // 3. Validate request body
    const body = await request.json();
    const validation = editMessageSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        { message: "Invalid message content" },
        { status: 400 }
      );
    }

    // 4. Check active membership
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

    // 5. Find the message
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        conversationId,
        senderId: authUser.id,
        deletedAt: null,
      },
    });

    if (!message) {
      return Response.json(
        { message: "Message not found or you cannot edit it" },
        { status: 404 }
      );
    }

    // 6. Only text messages can be edited
    if (message.type !== "TEXT") {
      return Response.json(
        { message: "Only text messages can be edited" },
        { status: 400 }
      );
    }

    // 7. Update message
    const updatedMessage = await prisma.message.update({
      where: {
        id: messageId,
      },
      data: {
        content: validation.data.content,
        
      },
      select: {
        id: true,
        conversationId: true,
        senderId: true,
        content: true,
        type: true,
        createdAt: true,
        updatedAt: true,
        
      },
    });

    return Response.json(
      {
        message: "Message updated successfully",
        data: updatedMessage,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Edit message error:", error);

    return Response.json(
      { message: "Unable to edit message" },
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

    // 2. Get route parameters
    const { conversationId, messageId } = await params;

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
        { message: "You are not an active member of this conversation" },
        { status: 403 }
      );
    }

    // 4. Find the conversation
    const conversation = await prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
      select: {
        id: true,
        type: true,
      },
    });

    if (!conversation) {
      return Response.json(
        { message: "Conversation not found" },
        { status: 404 }
      );
    }

    // 5. Find the message
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        conversationId,
        deletedAt: null,
      },
    });

    if (!message) {
      return Response.json(
        { message: "Message not found" },
        { status: 404 }
      );
    }

    // 6. Check deletion permissions
    const isSender = message.senderId === authUser.id;
    const isGroupAdmin =
      conversation.type === "GROUP" &&
      membership.role === "ADMIN";

    if (!isSender && !isGroupAdmin) {
      return Response.json(
        { message: "You do not have permission to delete this message" },
        { status: 403 }
      );
    }

    // 7. Soft delete message
    await prisma.message.update({
      where: {
        id: messageId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    return Response.json(
      {
        message: "Message deleted successfully",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Delete message error:", error);

    return Response.json(
      { message: "Unable to delete message" },
      { status: 500 }
    );
  }
}
