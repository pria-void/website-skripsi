import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan semua produk kustom
export async function GET() {
  try {
    const customProduk = await prisma.customProduk.findMany({
      include: {
        user: true,
        warna: true,
        bahan: true,
        motif: true,
      },
    });
    return NextResponse.json(customProduk);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat produk kustom baru
export async function POST(request) {
  try {
    const { id_pelanggan, id_warna, id_bahan, id_motif, harga } =
      await request.json();

    if (!id_pelanggan || !id_warna || !id_bahan || !id_motif) {
      return NextResponse.json(
        { message: "Required fields are missing" },
        { status: 400 }
      );
    }

    const newCustomProduk = await prisma.customProduk.create({
      data: {
        id_pelanggan,
        id_warna,
        id_bahan,
        id_motif,
        harga,
      },
    });
    return NextResponse.json(newCustomProduk, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
