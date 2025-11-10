import { NextResponse } from "next/server";
import { PrismaClient, StatusKonsultasi } from "@prisma/client";
import { currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET(request) {
  const authUser = await currentUser();

  if (!authUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const whereClause = {};
    if (status && Object.values(StatusKonsultasi).includes(status)) {
      whereClause.status = status;
    }

    const allKonsultasi = await prisma.konsultasi.findMany({
      where: whereClause,
      orderBy: {
        diperbaruiPada: "desc",
      },
      include: {
        pelanggan: {
          select: { nama_pelanggan: true, email_pelanggan: true },
        },
        pesan: {
          orderBy: { dikirimPada: "desc" },
          take: 1,
        },
      },
    });

    return NextResponse.json(allKonsultasi);
  } catch (error) {
    console.error("Admin error fetching all konsultasi:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
