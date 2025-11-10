import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { currentUser, getSession } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

// User memulai konsultasi baru
export async function POST(request) {
  const authUser = await currentUser();
  if (!authUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { subjek, konten } = await request.json();
    if (!subjek || !konten) {
      return NextResponse.json(
        { message: "Subjek dan konten diperlukan" },
        { status: 400 }
      );
    }

    // Gunakan transaksi untuk memastikan kedua operasi (buat konsultasi & pesan) berhasil
    const result = await prisma.$transaction(async (tx) => {
      const newKonsultasi = await tx.konsultasi.create({
        data: {
          subjek: subjek,
          id_pelanggan: authUser.id,
          status: "MENUNGGU_ADMIN",
        },
      });

      await tx.pesan.create({
        data: {
          konten: konten,
          id_konsultasi: newKonsultasi.id_konsultasi,
          id_pengirim: authUser.id,
        },
      });

      return newKonsultasi;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating konsultasi:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// User mendapatkan daftar konsultasinya
export async function GET() {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const konsultasiList = await prisma.konsultasi.findMany({
      where: {
        id_pelanggan: clerkUser.id,
      },
      orderBy: {
        diperbaruiPada: "desc",
      },
      include: {
        pesan: {
          orderBy: {
            dikirimPada: "desc",
          },
          take: 1,
        },
      },
    });
    return NextResponse.json(konsultasiList);
  } catch (error) {
    console.error("Error fetching konsultasi list:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
