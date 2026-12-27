
import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { directConversationSchema } from "@/lib/zod/schema";

export async function POST(request: Request) {
    try {
        // 1. Authenticate the current user
        const authUser = await authenticateRequest(request);

        if (!authUser) {
            return Response.json(
                { message: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Read and validate the request body
        let body: unknown;

        try {
            body = await request.json();
        } catch {
            return Response.json(
                { message: "Invalid JSON body" },
                { status: 400 }
            );
        }

        const result = directConversationSchema.safeParse(body);

        if (!result.success) {
            return Response.json(
                {
                    message: "Invalid conversation details",
                    errors: result.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { recipientId } = result.data;

        // 3. Prevent users from chatting with themselves
        if (recipientId === authUser.id) {
            return Response.json(
                { message: "You cannot start a conversation with yourself" },
                { status: 400 }
            );
        }

        // 4. Check whether the recipient exists and is active
        const recipient = await prisma.user.findFirst({
            where: {
                id: recipientId,
                isActive: true,
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
            },
        });

        if (!recipient) {
            return Response.json(
                { message: "Recipient not found" },
                { status: 404 }
            );
        }

        // 5. Arrange the IDs in a consistent order
        const userIds = [authUser.id, recipient.id].sort();

        const directUserOneId = userIds[0];
        const directUserTwoId = userIds[1];

        // 6. Check whether this conversation already exists
        const existingConversation = await prisma.conversation.findFirst({
            where: {
                directUserOneId,
                directUserTwoId,
            },
            select: {
                id: true,
                type: true,
                createdAt: true,
                members: {
                    where: {
                        leftAt: null,
                    },
                    select: {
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
            },
        });

        if (existingConversation) {
            return Response.json(
                {
                    message: "Conversation already exists",
                    conversation: existingConversation,
                },
                { status: 200 }
            );
        }

        // 7. Create the conversation and add both members
        const conversation = await prisma.$transaction(async (tx) => {
            const newConversation = await tx.conversation.create({
                data: {
                    type: "DIRECT",
                    directUserOneId,
                    directUserTwoId,
                    createdById: authUser.id,

                    members: {
                        create: [
                            {
                                userId: authUser.id,
                            },
                            {
                                userId: recipient.id,
                            },
                        ],
                    },
                },
                select: {
                    id: true,
                    type: true,
                    createdAt: true,
                    members: {
                        where: {
                            leftAt: null,
                        },
                        select: {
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
                },
            });

            return newConversation;
        });

        // 8. Return the newly created conversation
        return Response.json(
            {
                message: "Conversation created successfully",
                conversation,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create direct conversation error:", error);

        // Handle a concurrent request that created the same conversation
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return Response.json(
                { message: "A direct conversation between these users already exists" },
                { status: 409 }
            );
        }

        return Response.json(
            { message: "Unable to create conversation" },
            { status: 500 }
        );
    }
}