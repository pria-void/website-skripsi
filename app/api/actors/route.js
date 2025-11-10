import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Fungsi untuk mendapatkan semua actor (GET)
export async function GET() {
  try {
    const actors = await prisma.actor.findMany();
    return NextResponse.json(actors);
  } catch (error) {
    console.error("Error fetching actors:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk membuat actor baru (POST)
export async function POST(request) {
  try {
    const { nama } = await request.json();

    if (!nama) {
      return NextResponse.json(
        { message: "Nama actor is required" },
        { status: 400 }
      );
    }

    const newActor = await prisma.actor.create({
      data: {
        nama: nama,
      },
    });
    return NextResponse.json(newActor, { status: 201 });
  } catch (error) {
    console.error("Error creating actor:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
