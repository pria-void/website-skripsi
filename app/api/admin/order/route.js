// file: app/api/admin/orders/route.js
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const orders = await prisma.pesanan.findMany({
      where: {
        // Mengambil semua pesanan kecuali yang masih di dalam keranjang
        NOT: {
          status: "DALAM_KERANJANG",
        },
      },
      include: {
        user: {
          select: {
            nama_pelanggan: true,
          },
        },
      },
      orderBy: {
        tanggal: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Admin error fetching orders:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
