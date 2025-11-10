// file: app/api/admin/stats/summary/route.js
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. Total Pendapatan dari pesanan yang sudah selesai
    const totalRevenueResult = await prisma.pesanan.aggregate({
      _sum: {
        total_harga: true,
      },
      // Anda bisa menambahkan filter status jika ada, misal: status: 'selesai'
    });

    // 2. Pesanan Baru Hari Ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newOrdersToday = await prisma.pesanan.count({
      where: {
        tanggal: {
          gte: today,
        },
      },
    });

    // 3. Total Pengguna
    const totalUsers = await prisma.user.count();

    // 4. Konsultasi yang Menunggu Balasan Admin
    const pendingConsultations = await prisma.konsultasi.count({
      where: {
        status: "MENUNGGU_ADMIN",
      },
    });

    const stats = {
      totalRevenue: totalRevenueResult._sum.total_harga || 0,
      newOrdersToday: newOrdersToday,
      totalUsers: totalUsers,
      pendingConsultations: pendingConsultations,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Admin stats summary error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
