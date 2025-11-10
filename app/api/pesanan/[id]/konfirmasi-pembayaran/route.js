// file: app/api/pesanan/[pesananId]/konfirmasi-pembayaran/route.js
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
    const { buktiPembayaranUrl } = await request.json();

    if (!buktiPembayaranUrl) {
      return NextResponse.json(
        { error: "Payment proof URL is required" },
        { status: 400 }
      );
    }

    const pesananIdInt = parseInt(id);
    if (isNaN(pesananIdInt)) {
      return NextResponse.json({ error: "Invalid Order ID" }, { status: 400 });
    }

    // Update pesanan dengan URL bukti dan ubah statusnya
    const updatedPesanan = await prisma.pesanan.update({
      where: {
        id_pesanan: pesananIdInt,
        id_pelanggan: userId, // Keamanan: pastikan user hanya bisa update pesanannya sendiri
      },
      data: {
        buktiPembayaranUrl: buktiPembayaranUrl,
        status: "MENUNGGU_KONFIRMASI", // Status diubah menjadi menunggu konfirmasi admin
      },
    });

    return NextResponse.json(updatedPesanan);
  } catch (error) {
    console.error("Error confirming payment:", error);
    // Handle kasus jika pesanan tidak ditemukan
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Order not found or access denied" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
