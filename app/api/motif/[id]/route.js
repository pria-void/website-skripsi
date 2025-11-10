import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Fungsi untuk mendapatkan satu motif berdasarkan ID
export async function GET(request, { params }) {
  try {
    const motif = await prisma.motif.findUnique({
      where: { id_motif: parseInt(params.id) },
    });
    if (!motif) {
      return NextResponse.json({ message: "Motif not found" }, { status: 404 });
    }
    return NextResponse.json(motif);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui motif berdasarkan ID
export async function PUT(request, { params }) {
  try {
    const { nama_motif, harga, imageUrl } = await request.json();
    const { id } = await params;

    const updatedMotif = await prisma.motif.update({
      where: { id_motif: parseInt(id) },
      data: {
        nama_motif,
        harga,
        imageUrl,
      },
    });
    return NextResponse.json(updatedMotif);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Motif not found" }, { status: 404 });
    }

    console.log(error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk menghapus motif berdasarkan ID
export async function DELETE(request, { params }) {
  try {
    await prisma.motif.delete({
      where: { id_motif: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Motif not found" }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
