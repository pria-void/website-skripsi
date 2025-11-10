import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan satu produk kustom berdasarkan ID
export async function GET(request, { params }) {
  try {
    const customProduk = await prisma.customProduk.findUnique({
      where: { id_costume: parseInt(params.id) },
      include: {
        user: true,
        warna: true,
        bahan: true,
        motif: true,
      },
    });
    if (!customProduk) {
      return NextResponse.json(
        { message: "Custom Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(customProduk);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui produk kustom berdasarkan ID
export async function PUT(request, { params }) {
  try {
    const { id_warna, id_bahan, id_motif, harga } = await request.json();
    const updatedCustomProduk = await prisma.customProduk.update({
      where: { id_costume: parseInt(params.id) },
      data: {
        id_warna,
        id_bahan,
        id_motif,
        harga,
      },
    });
    return NextResponse.json(updatedCustomProduk);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Custom Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk menghapus produk kustom berdasarkan ID
export async function DELETE(request, { params }) {
  try {
    await prisma.customProduk.delete({
      where: { id_costume: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Custom Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
