import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan semua warna
export async function GET() {
  try {
    const warna = await prisma.warna.findMany();
    return NextResponse.json(warna);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat warna baru
export async function POST(request) {
  try {
    const { nama_warna, kode_hex } = await request.json();
    const newWarna = await prisma.warna.create({
      data: {
        nama_warna,
        kode_hex,
      },
    });
    return NextResponse.json(newWarna, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
