import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan semua bahan
export async function GET() {
  try {
    const bahan = await prisma.bahan.findMany();
    return NextResponse.json(bahan);
  } catch (error) {
    console.error("Error fetching bahan:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat bahan baru
export async function POST(request) {
  try {
    const { nama_bahan, harga, imageUrl } = await request.json();

    if (!nama_bahan || harga === undefined) {
      return NextResponse.json(
        { message: "nama_bahan and harga are required" },
        { status: 400 }
      );
    }

    const newBahan = await prisma.bahan.create({
      data: {
        nama_bahan,
        harga,
        imageUrl,
      },
    });
    return NextResponse.json(newBahan, { status: 201 });
  } catch (error) {
    console.error("Error creating bahan:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
