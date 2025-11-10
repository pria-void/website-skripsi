import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan detail satu pesanan (GET by ID)
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const pesanan = await prisma.pesanan.findUnique({
      where: {
        id_pesanan: parseInt(id),
      },
      include: {
        user: {
          select: {
            nama_pelanggan: true,
            email_pelanggan: true,
            alamat_pelanggan: true,
          },
        },
        produk: true,
        customProduk: {
          include: {
            bahan: true,
            motif: true,
            warna: true,
          },
        },
      },
    });

    if (!pesanan) {
      return NextResponse.json(
        { message: "Pesanan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(pesanan);
  } catch (error) {
    console.error(`Error fetching pesanan with ID ${params.id}:`, error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui status pesanan (PUT/PATCH)
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400 }
      );
    }

    const updatedPesanan = await prisma.pesanan.update({
      where: {
        id_pesanan: parseInt(id),
      },
      data: {
        status: status,
      },
    });

    return NextResponse.json(updatedPesanan);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Pesanan not found" },
        { status: 404 }
      );
    }
    console.error(`Error updating pesanan with ID ${params.id}:`, error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await prisma.pesanan.delete({
      where: { id_pesanan: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Pesanan not found" },
        { status: 404 }
      );
    }
    console.error("Error deleting pesanan:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
