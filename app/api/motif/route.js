import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan semua motif
export async function GET() {
  try {
    const motif = await prisma.motif.findMany();
    return NextResponse.json(motif);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat motif baru
export async function POST(request) {
  try {
    const { nama_motif, harga, imageUrl } = await request.json();
    const newMotif = await prisma.motif.create({
      data: {
        nama_motif,
        harga,
        imageUrl,
      },
    });
    return NextResponse.json(newMotif, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
