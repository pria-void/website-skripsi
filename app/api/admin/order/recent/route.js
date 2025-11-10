// file: app/api/admin/orders/recent/route.js
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const recentOrders = await prisma.pesanan.findMany({
      take: 5,
      orderBy: {
        tanggal: "desc",
      },
      include: {
        user: {
          select: {
            nama_pelanggan: true,
            imageUrl: true,
          },
        },
      },
    });

    return NextResponse.json(recentOrders);
  } catch (error) {
    console.error("Admin recent orders error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
