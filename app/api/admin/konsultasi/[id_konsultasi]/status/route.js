import { NextResponse } from "next/server";
import { PrismaClient, StatusKonsultasi } from "@prisma/client";
import { currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function PUT(request, { params }) {
  const authUser = await currentUser();

  if (!authUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id_konsultasi } = params;
    const { status } = await request.json();

    if (!status || !Object.values(StatusKonsultasi).includes(status)) {
      return NextResponse.json(
        { message: "Status tidak valid" },
        { status: 400 }
      );
    }

    const updatedKonsultasi = await prisma.konsultasi.update({
      where: {
        id_konsultasi: parseInt(id_konsultasi),
      },
      data: {
        status: status,
      },
    });

    return NextResponse.json(updatedKonsultasi);
  } catch (error) {
    console.error("Admin error updating status:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
