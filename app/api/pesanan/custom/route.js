import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    const { kuantitas, id_pelanggan, total_harga, customProdukData } =
      await request.json();

    // Validasi input dasar
    if (!kuantitas || !id_pelanggan || !total_harga || !customProdukData) {
      return NextResponse.json(
        { message: "Data yang diperlukan tidak lengkap." },
        { status: 400 }
      );
    }

    const newPesanan = await prisma.$transaction(async (tx) => {
      const newCustomProduk = await tx.customProduk.create({
        data: {
          id_pelanggan: id_pelanggan,
          id_warna: customProdukData.id_warna,
          id_bahan: customProdukData.id_bahan,
          id_motif: customProdukData.id_motif,
          harga: customProdukData.harga,
        },
      });

      const pesanan = await tx.pesanan.create({
        data: {
          tanggal: new Date(),
          kuantitas,
          id_pelanggan,
          total_harga,
          status: "DIPROSES",
          id_costume: newCustomProduk.id_costume,
        },
      });

      return pesanan;
    });

    return NextResponse.json(newPesanan, { status: 201 });
  } catch (error) {
    console.error("Error creating custom order with transaction:", error);
    return NextResponse.json(
      { message: "Gagal membuat pesanan. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
