import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan satu bahan berdasarkan ID
export async function GET(request, { params }) {
  try {
    const bahan = await prisma.bahan.findUnique({
      where: { id_bahan: parseInt(params.id) },
    });
    if (!bahan) {
      return NextResponse.json({ message: "Bahan not found" }, { status: 404 });
    }
    return NextResponse.json(bahan);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui bahan berdasarkan ID
export async function PUT(request, { params }) {
  try {
    const { nama_bahan, harga, imageUrl } = await request.json();
    const updatedBahan = await prisma.bahan.update({
      where: { id_bahan: parseInt(params.id) },
      data: {
        nama_bahan,
        harga,
        imageUrl,
      },
    });
    return NextResponse.json(updatedBahan);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Bahan not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk menghapus bahan berdasarkan ID
export async function DELETE(request, { params }) {
  try {
    await prisma.bahan.delete({
      where: { id_bahan: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Bahan not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
