import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan satu warna berdasarkan ID
export async function GET(request, { params }) {
  try {
    const warna = await prisma.warna.findUnique({
      where: { id_warna: parseInt(params.id) },
    });
    if (!warna) {
      return NextResponse.json({ message: "Warna not found" }, { status: 404 });
    }
    return NextResponse.json(warna);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui warna berdasarkan ID
export async function PUT(request, { params }) {
  try {
    const { nama_warna, kode_hex } = await request.json();
    const updatedWarna = await prisma.warna.update({
      where: { id_warna: parseInt(params.id) },
      data: {
        nama_warna,
        kode_hex,
      },
    });
    return NextResponse.json(updatedWarna);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Warna not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk menghapus warna berdasarkan ID
export async function DELETE(request, { params }) {
  try {
    await prisma.warna.delete({
      where: { id_warna: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Warna not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
