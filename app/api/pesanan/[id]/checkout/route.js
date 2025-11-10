import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth, currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function PUT(request, { params }) {
  try {
    const clerkUser = await currentUser();
    const userId = clerkUser.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const { alamat_pengiriman, buktiPembayaranUrl } = await request.json();

    if (!alamat_pengiriman || !buktiPembayaranUrl) {
      return NextResponse.json(
        { error: "Alamat pengiriman dan bukti pembayaran diperlukan." },
        { status: 400 }
      );
    }

    const pesananIdInt = parseInt(id);
    if (isNaN(pesananIdInt)) {
      return NextResponse.json(
        { error: "ID Pesanan tidak valid" },
        { status: 400 }
      );
    }

    // Update pesanan dengan data baru
    const updatedPesanan = await prisma.pesanan.update({
      where: {
        id_pesanan: pesananIdInt,
        id_pelanggan: userId, // Keamanan: pastikan user hanya bisa update pesanannya sendiri
      },
      data: {
        alamat_pengiriman: alamat_pengiriman,
        buktiPembayaranUrl: buktiPembayaranUrl,
        status: "MENUNGGU_KONFIRMASI", // Ubah status menjadi menunggu konfirmasi
        tanggal: new Date(), // Perbarui tanggal pesanan ke waktu checkout
      },
    });

    return NextResponse.json(updatedPesanan);
  } catch (error) {
    console.error("Error during checkout process:", error);
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan atau akses ditolak" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
