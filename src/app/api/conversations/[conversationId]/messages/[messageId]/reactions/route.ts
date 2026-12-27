import { z } from "zod";
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

type RouteContext = {
  params: Promise<{ conversationId: string; messageId: string }>;
};

const reactionSchema = z.object({
  emoji: z.string().trim().min(1).max(32),
});

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const authUser = await authenticateRequest(request);
    if (!authUser) return Response.json({ message: "Unauthorized" }, { status: 401 });

    const { conversationId, messageId } = await params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ message: "Invalid request body" }, { status: 400 });
    }
    const validation = reactionSchema.safeParse(body);
    if (!validation.success) {
      return Response.json({ message: "Emoji must be a non-empty string of at most 32 characters" }, { status: 400 });
    }

    const membership = await prisma.conversationMember.findFirst({
      where: { conversationId, userId: authUser.id, status: "ACTIVE" },
    });
    if (!membership) return Response.json({ message: "You are not an active member of this conversation" }, { status: 403 });

    const message = await prisma.message.findFirst({
      where: { id: messageId, conversationId, deletedAt: null },
      select: { id: true },
    });
    if (!message) return Response.json({ message: "Message not found" }, { status: 404 });

    const reaction = await prisma.messageReaction.upsert({
      where: { messageId_userId: { messageId, userId: authUser.id } },
      create: { messageId, userId: authUser.id, emoji: validation.data.emoji },
      update: { emoji: validation.data.emoji },
    });
    return Response.json({ reaction }, { status: 200 });
  } catch {
    return Response.json({ message: "Unable to save reaction" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const authUser = await authenticateRequest(request);
    if (!authUser) return Response.json({ message: "Unauthorized" }, { status: 401 });

    const { conversationId, messageId } = await params;
    const membership = await prisma.conversationMember.findFirst({
      where: { conversationId, userId: authUser.id, status: "ACTIVE" },
    });
    if (!membership) return Response.json({ message: "You are not an active member of this conversation" }, { status: 403 });

    const message = await prisma.message.findFirst({
      where: { id: messageId, conversationId, deletedAt: null },
      select: { id: true },
    });
    if (!message) return Response.json({ message: "Message not found" }, { status: 404 });

    await prisma.messageReaction.deleteMany({ where: { messageId, userId: authUser.id } });
    return Response.json({ success: true, message: "Reaction removed" });
  } catch {
    return Response.json({ message: "Unable to remove reaction" }, { status: 500 });
  }
}
