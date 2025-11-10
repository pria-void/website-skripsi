import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        actor: true,
      },
      orderBy: {
        nama_pelanggan: "asc",
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Admin error fetching users:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
