import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth, currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

// GET user's cart
export async function GET(req) {
  const clerkUser = await currentUser();
  const userId = clerkUser.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cartItems = await prisma.pesanan.findMany({
      where: {
        id_pelanggan: userId, // Use userId from Clerk
        status: "DALAM_KERANJANG",
      },
      include: {
        produk: true, // Include standard product details
        customProduk: {
          // Include custom product details
          include: {
            bahan: true,
            warna: true,
            motif: true,
          },
        },
      },
      orderBy: {
        id_pesanan: "asc",
      },
    });

    return NextResponse.json(cartItems);
  } catch (error) {
    console.error("Error fetching cart:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// ADD or UPDATE item in cart
export async function POST(req) {
  const clerkUser = await currentUser();
  const userId = clerkUser.id;

  console.log("USER ID", clerkUser.id);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId, quantity } = await req.json();

    if (!productId || quantity == null) {
      return NextResponse.json(
        { error: "Product ID and quantity are required" },
        { status: 400 }
      );
    }

    const product = await prisma.produk.findUnique({
      where: { id_produk: productId },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const existingCartItem = await prisma.pesanan.findFirst({
      where: {
        id_pelanggan: userId, // Use userId from Clerk
        id_produk: productId,
        status: "DALAM_KERANJANG",
      },
    });

    const total_harga = (product.hargaDiskon ?? product.harga) * quantity;

    if (existingCartItem) {
      if (quantity <= 0) {
        await prisma.pesanan.delete({
          where: { id_pesanan: existingCartItem.id_pesanan },
        });
        return NextResponse.json({ message: "Item removed from cart" });
      } else {
        const updatedItem = await prisma.pesanan.update({
          where: { id_pesanan: existingCartItem.id_pesanan },
          data: { kuantitas: quantity, total_harga },
        });
        return NextResponse.json(updatedItem);
      }
    } else {
      if (quantity > 0) {
        const newItem = await prisma.pesanan.create({
          data: {
            id_pelanggan: userId, // Use userId from Clerk
            id_produk: productId,
            kuantitas: quantity,
            total_harga,
            status: "DALAM_KERANJANG",
          },
        });
        return NextResponse.json(newItem, { status: 201 });
      }
      return NextResponse.json({ message: "Nothing to add" });
    }
  } catch (error) {
    console.error("Error updating cart:", error);
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 }
    );
  }
}

// DELETE item from cart
export async function DELETE(req) {
  const { userId } = auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { pesananId } = await req.json();

    if (!pesananId) {
      return NextResponse.json(
        { error: "Cart item ID is required" },
        { status: 400 }
      );
    }

    // Make sure the user owns this cart item before deleting
    await prisma.pesanan.deleteMany({
      where: {
        id_pesanan: pesananId,
        id_pelanggan: userId, // Use userId from Clerk
      },
    });

    return NextResponse.json({ message: "Item successfully removed" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    return NextResponse.json(
      { error: "Failed to remove item from cart" },
      { status: 500 }
    );
  }
}
