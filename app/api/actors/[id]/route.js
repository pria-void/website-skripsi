import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Fungsi untuk mendapatkan satu actor berdasarkan ID (GET by ID)
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const actor = await prisma.actor.findUnique({
      where: {
        id_actor: parseInt(id),
      },
    });

    if (!actor) {
      return NextResponse.json({ message: "Actor not found" }, { status: 404 });
    }

    return NextResponse.json(actor);
  } catch (error) {
    console.error("Error fetching actor:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk memperbarui actor berdasarkan ID (PUT)
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const { nama } = await request.json();

    if (!nama) {
      return NextResponse.json(
        { message: "Nama actor is required" },
        { status: 400 }
      );
    }

    const updatedActor = await prisma.actor.update({
      where: {
        id_actor: parseInt(id),
      },
      data: {
        nama: nama,
      },
    });

    return NextResponse.json(updatedActor);
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Actor not found" }, { status: 404 });
    }
    console.error("Error updating actor:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Fungsi untuk menghapus actor berdasarkan ID (DELETE)
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    await prisma.actor.delete({
      where: {
        id_actor: parseInt(id),
      },
    });

    return new NextResponse(null, { status: 204 }); // No Content
  } catch (error) {
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Actor not found" }, { status: 404 });
    }
    console.error("Error deleting actor:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
