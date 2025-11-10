// File: app/api/produk/[id]/route.js

import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET a single product by ID
export async function GET(request, { params }) {
  try {
    const produk = await prisma.produk.findUnique({
      where: { id_produk: parseInt(params.id) },
    });
    if (!produk) {
      return NextResponse.json(
        { message: "Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(produk);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// UPDATE a product by ID
export async function PUT(request, { params }) {
  try {
    const {
      nama_produk,
      deskripsi,
      stok,
      harga,
      imageUrl,
      hargaDiskon,
      rating,
      kategori,
      brand,
    } = await request.json();
    const updatedProduk = await prisma.produk.update({
      where: { id_produk: parseInt(params.id) },
      data: {
        nama_produk,
        deskripsi,
        stok,
        harga,
        imageUrl,
        hargaDiskon,
        rating,
        kategori,
        brand,
      },
    });
    return NextResponse.json(updatedProduk);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE a product by ID
export async function DELETE(request, { params }) {
  try {
    await prisma.produk.delete({
      where: { id_produk: parseInt(params.id) },
    });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Produk not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
