import { authenticateRequest } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { profileUpdateSchema } from "@/lib/zod/schema";

export async function GET(request: Request) {
  try {
    // 1. Authenticate the user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get the user's profile
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        profile: {
          select: {
            avatarUrl: true,
            bio: true,
            phoneNumber: true,
          },
        },
      },
    });

    if (!user) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // 3. Return the profile
    return Response.json({
      profile: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        avatarUrl: user.profile?.avatarUrl ?? null,
        bio: user.profile?.bio ?? null,
        phoneNumber: user.profile?.phoneNumber ?? null,
      },
    });

  } catch (error) {
    console.error("Get profile error:", error);

    return Response.json(
      { message: "Unable to retrieve profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    // 1. Authenticate the user
    const authUser = await authenticateRequest(request);

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Read the request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    // 3. Validate the request body
    const result = profileUpdateSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        {
          message: "Invalid profile details",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      firstName,
      lastName,
      avatarUrl,
      bio,
      phoneNumber,
    } = result.data;

    // 4. Prepare the User data
    const userData: {
      firstName?: string;
      lastName?: string;
    } = {};

    if (firstName !== undefined && lastName !== undefined) {
      userData.firstName = firstName;
      userData.lastName = lastName;

    } else if (firstName !== undefined) {
      userData.firstName = firstName;

    } else if (lastName !== undefined) {
      userData.lastName = lastName;

    } else {
      // No name changes were requested.
    }

    // 5. Prepare the UserProfile data
    const profileData: {
      avatarUrl?: string | null;
      bio?: string | null;
      phoneNumber?: string | null;
    } = {};

    if (avatarUrl !== undefined) {
      profileData.avatarUrl = avatarUrl || null;
    }

    if (bio !== undefined) {
      profileData.bio = bio;
    }

    if (phoneNumber !== undefined) {
      profileData.phoneNumber = phoneNumber;
    }

    // 6. Update the database
    const updatedUser = await prisma.$transaction(async (tx) => {

      // Update the User table
      if (firstName !== undefined || lastName !== undefined) {
        await tx.user.update({
          where: { id: authUser.id },
          data: userData,
        });
      }

      // Update or create the UserProfile record
      if (
        avatarUrl !== undefined ||
        bio !== undefined ||
        phoneNumber !== undefined
      ) {
        await tx.userProfile.upsert({
          where: { userId: authUser.id },

          create: {
            userId: authUser.id,
            ...profileData,
          },

          update: profileData,
        });
      }

      // Get the updated user details
      return await tx.user.findUnique({
        where: { id: authUser.id },
        select: {
          firstName: true,
          lastName: true,
          email: true,
          profile: {
            select: {
              avatarUrl: true,
              bio: true,
              phoneNumber: true,
            },
          },
        },
      });
    });

    // 7. Return the updated profile
    if (!updatedUser) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Profile updated successfully",
      profile: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        avatarUrl: updatedUser.profile?.avatarUrl ?? null,
        bio: updatedUser.profile?.bio ?? null,
        phoneNumber: updatedUser.profile?.phoneNumber ?? null,
      },
    });

  } catch (error) {
    console.error("Update profile error:", error);

    return Response.json(
      { message: "Unable to update profile" },
      { status: 500 }
    );
  }
}