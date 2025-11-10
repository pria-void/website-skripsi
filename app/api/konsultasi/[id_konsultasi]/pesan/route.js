import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function POST(request, { params }) {
  const authUser = await currentUser();

  if (!authUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id_konsultasi } = params;
    const { konten } = await request.json();

    if (!konten) {
      return NextResponse.json(
        { message: "Konten tidak boleh kosong" },
        { status: 400 }
      );
    }

    const konsultasiId = parseInt(id_konsultasi);

    // Keamanan: Cek apakah user adalah pemilik konsultasi ini sebelum mengirim pesan
    const targetKonsultasi = await prisma.konsultasi.findFirst({
      where: {
        id_konsultasi: konsultasiId,
        id_pelanggan: authUser.id,
      },
    });

    if (!targetKonsultasi) {
      return NextResponse.json(
        { message: "Konsultasi tidak ditemukan atau Anda tidak punya akses" },
        { status: 404 }
      );
    }

    // Gunakan transaksi untuk membuat pesan dan update timestamp konsultasi
    const newMessage = await prisma.$transaction(async (tx) => {
      const createdPesan = await tx.pesan.create({
        data: {
          konten,
          id_konsultasi: konsultasiId,
          id_pengirim: authUser.id,
        },
      });

      await tx.konsultasi.update({
        where: { id_konsultasi: konsultasiId },
        data: { diperbaruiPada: new Date() },
      });

      return createdPesan;
    });

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
