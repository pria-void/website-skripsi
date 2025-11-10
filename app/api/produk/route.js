import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

// GET all products
export async function GET() {
  const { userId, sessionClaims } = auth();
  console.log(userId);

  try {
    const produk = await prisma.produk.findMany();
    return NextResponse.json(produk);
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// CREATE a new product
export async function POST(request) {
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
    const newProduk = await prisma.produk.create({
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
    return NextResponse.json(newProduk, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
