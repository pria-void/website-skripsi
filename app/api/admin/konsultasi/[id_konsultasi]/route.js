// file: app/api/admin/konsultasi/[id_konsultasi]/route.js

import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth, currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

// Fungsi untuk admin mendapatkan detail satu konsultasi
export async function GET(request, { params }) {
  try {
    const userClerk = await currentUser();
    const userId = userClerk.id;

    // 1. Cek Autentikasi & Otorisasi Admin
    if (!userId) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id_konsultasi } = await params;
    const konsultasiId = parseInt(id_konsultasi);

    if (isNaN(konsultasiId)) {
      return NextResponse.json(
        { message: "ID Konsultasi tidak valid" },
        { status: 400 }
      );
    }

    // Gunakan transaksi untuk memastikan semua operasi atomik
    const result = await prisma.$transaction(async (tx) => {
      // Ambil data konsultasi saat ini
      const konsultasi = await tx.konsultasi.findUnique({
        where: { id_konsultasi: konsultasiId },
      });

      if (!konsultasi) {
        // Lempar error agar transaksi di-rollback dan ditangkap oleh blok catch
        throw new Error("Konsultasi tidak ditemukan");
      }

      // 2. Logika Bisnis: Assign admin & ubah status jika perlu
      let dataToUpdate = {};
      // Jika belum ada admin yang menangani
      if (!konsultasi.id_admin) {
        dataToUpdate.id_admin = userId;
      }
      // Jika statusnya masih menunggu
      if (konsultasi.status === "MENUNGGU_ADMIN") {
        dataToUpdate.status = "DIBUKA";
      }

      // Lakukan update jika ada data yang perlu diubah
      if (Object.keys(dataToUpdate).length > 0) {
        await tx.konsultasi.update({
          where: { id_konsultasi: konsultasiId },
          data: dataToUpdate,
        });
      }

      // 3. Tandai pesan dari user sebagai sudah dibaca oleh admin
      await tx.pesan.updateMany({
        where: {
          id_konsultasi: konsultasiId,
          id_pengirim: konsultasi.id_pelanggan, // Hanya pesan dari pelanggan
          sudahDibaca: false,
        },
        data: {
          sudahDibaca: true,
        },
      });

      // 4. Ambil data final untuk dikirim sebagai respons
      const finalKonsultasi = await tx.konsultasi.findUnique({
        where: { id_konsultasi: konsultasiId },
        include: {
          pelanggan: {
            select: { nama_pelanggan: true, email_pelanggan: true },
          },
          pesan: {
            orderBy: { dikirimPada: "asc" },
            include: {
              pengirim: {
                select: { id: true, nama_pelanggan: true, imageUrl: true },
              },
            },
          },
        },
      });

      return finalKonsultasi;
    });

    if (!result) {
      return NextResponse.json(
        { message: "Konsultasi tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Admin error fetching detail konsultasi:", error);
    // Cek jika error karena tidak ditemukan dari dalam transaksi
    if (error.message === "Konsultasi tidak ditemukan") {
      return NextResponse.json({ message: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const userClerk = await currentUser();
    const userId = userClerk.id;

    // 1. Cek Autentikasi & Otorisasi Admin
    if (!userId) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id_konsultasi } = params;
    const { konten } = await request.json();
    const konsultasiId = parseInt(id_konsultasi);

    if (!konten) {
      return NextResponse.json(
        { message: "Konten tidak boleh kosong" },
        { status: 400 }
      );
    }
    if (isNaN(konsultasiId)) {
      return NextResponse.json(
        { message: "ID Konsultasi tidak valid" },
        { status: 400 }
      );
    }

    // Gunakan transaksi untuk membuat pesan dan update timestamp
    const newMessage = await prisma.$transaction(async (tx) => {
      // Pastikan konsultasi ada sebelum mengirim pesan
      const konsultasi = await tx.konsultasi.findUnique({
        where: { id_konsultasi: konsultasiId },
      });

      if (!konsultasi) {
        throw new Error("Konsultasi tidak ditemukan");
      }

      // Buat pesan baru
      const createdPesan = await tx.pesan.create({
        data: {
          konten,
          id_konsultasi: konsultasiId,
          id_pengirim: userId, // ID admin yang mengirim
        },
      });

      // Update timestamp konsultasi untuk menandakan aktivitas baru
      await tx.konsultasi.update({
        where: { id_konsultasi: konsultasiId },
        data: { diperbaruiPada: new Date() },
      });

      return createdPesan;
    });

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    console.error("Admin error sending message:", error);
    if (error.message === "Konsultasi tidak ditemukan") {
      return NextResponse.json({ message: error.message }, { status: 404 });
    }
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
