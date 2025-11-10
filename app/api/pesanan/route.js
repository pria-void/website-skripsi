import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan semua pesanan (GET all)
export async function GET() {
  try {
    const pesanan = await prisma.pesanan.findMany({
      include: {
        user: {
          select: {
            nama_pelanggan: true,
            email_pelanggan: true,
          },
        },
        produk: true,
        customProduk: true,
      },
      orderBy: {
        tanggal: "desc",
      },
    });
    return NextResponse.json(pesanan);
  } catch (error) {
    console.error("Error fetching pesanan:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat pesanan baru (POST)
export async function POST(request) {
  try {
    const { kuantitas, id_pelanggan, total_harga, id_produk, id_costume } =
      await request.json();

    if (!kuantitas || !id_pelanggan || (!id_produk && !id_costume)) {
      return NextResponse.json(
        { message: "Required fields are missing" },
        { status: 400 }
      );
    }

    const newPesanan = await prisma.pesanan.create({
      data: {
        tanggal: new Date(),
        kuantitas,
        id_pelanggan,
        total_harga,
        id_produk,
        id_costume,
        status: "DIPROSES",
      },
    });
    return NextResponse.json(newPesanan, { status: 201 });
  } catch (error) {
    console.error("Error creating pesanan:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
