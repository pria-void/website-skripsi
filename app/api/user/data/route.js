import prisma from "@/lib/prisma";
import { clerkClient, currentUser } from "@clerk/nextjs/server"; // Use clerkClient to fetch user data
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("id");
    // const { userId,  } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    let user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (user) {
      return NextResponse.json({ success: true, user });
    }

    console.log(`User with ID: ${userId} not found. Creating new user.`);

    console.log("CLERK CLIENT::", clerkClient);

    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json(
        { success: false, message: "User not found in Clerk" },
        { status: 404 }
      );
    }

    const primaryEmail = clerkUser.emailAddresses.find(
      (email) => email.id === clerkUser.primaryEmailAddressId
    );

    if (!primaryEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "User must have a primary email address in Clerk",
        },
        { status: 400 }
      );
    }

    const newUser = await prisma.user.create({
      data: {
        id: userId,
        email_pelanggan: primaryEmail.emailAddress,
        nama_pelanggan: `${clerkUser.firstName || ""} ${
          clerkUser.lastName || ""
        }`.trim(),
        imageUrl: clerkUser.imageUrl,
        id_actor: 1,
      },
    });

    console.log(`Successfully created new user with ID: ${newUser.id}`);

    return NextResponse.json({ success: true, user: newUser }, { status: 201 });
  } catch (error) {
    console.error("Error in GET user route:", error);

    if (error.clerkError) {
      return NextResponse.json(
        { success: false, message: error.errors[0].longMessage },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "An internal server error occurred" },
      { status: 500 }
    );
  }
}
