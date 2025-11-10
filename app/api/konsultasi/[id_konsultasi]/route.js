import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET(request, { params }) {
  const authUser = await currentUser();

  if (!authUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id_konsultasi } = await params;
    const konsultasiId = parseInt(id_konsultasi);

    const konsultasi = await prisma.konsultasi.findUnique({
      where: {
        id_konsultasi: konsultasiId,
      },
      include: {
        pesan: {
          orderBy: {
            dikirimPada: "asc",
          },
          include: {
            pengirim: {
              select: { nama_pelanggan: true, imageUrl: true },
            },
          },
        },
      },
    });

    if (!konsultasi) {
      return NextResponse.json(
        { message: "Konsultasi tidak ditemukan" },
        { status: 404 }
      );
    }

    // Keamanan: Pastikan user hanya bisa mengakses konsultasi miliknya
    if (konsultasi.id_pelanggan !== authUser.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Tandai pesan dari admin sebagai sudah dibaca oleh user
    await prisma.pesan.updateMany({
      where: {
        id_konsultasi: konsultasiId,
        id_pengirim: { not: authUser.id }, // Pesan yang bukan dari user ini
        sudahDibaca: false,
      },
      data: {
        sudahDibaca: true,
      },
    });

    return NextResponse.json(konsultasi);
  } catch (error) {
    console.error("Error fetching konsultasi detail:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
