import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth, currentUser } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function GET() {
  const userClerk = await currentUser();
  const userId = userClerk.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch all order items for the user (excluding items still in the cart)
    const orderItems = await prisma.pesanan.findMany({
      where: {
        id_pelanggan: userId,
        NOT: {
          status: "DALAM_KERANJANG",
        },
      },
      include: {
        produk: true, // Include product details for each item
      },
      orderBy: {
        tanggal: "desc", // Show the most recent orders first
      },
    });

    // 2. Group the items into distinct orders
    const groupedOrders = orderItems.reduce((acc, item) => {
      // Create a unique key for each order based on date and address
      const orderKey = `${item.tanggal.toISOString()}-${
        item.alamat_pengiriman
      }`;

      // If this is the first item of a new order, initialize the order object
      if (!acc[orderKey]) {
        acc[orderKey] = {
          id: orderKey, // Use the key as a unique ID for the map function
          date: item.tanggal,
          address: item.alamat_pengiriman,
          status: item.status,
          order_id: item.id_pesanan,
          items: [],
          totalAmount: 0,
        };
      }

      // Add the current item to its corresponding order
      acc[orderKey].items.push(item);
      // Add the item's price to the order's total amount
      acc[orderKey].totalAmount += item.total_harga || 0;

      return acc;
    }, {});

    // 3. Convert the grouped orders object back into an array
    const result = Object.values(groupedOrders);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const clerkUser = await currentUser();
  const userId = clerkUser.id;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { shippingAddress } = await req.json();

    if (!shippingAddress) {
      return NextResponse.json(
        { error: "Shipping address is required" },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.pesanan.updateMany({
      where: {
        id_pelanggan: userId,
        status: "DALAM_KERANJANG",
      },
      data: {
        status: "MENUNGGU_PEMBAYARAN",
        tanggal: new Date(),
        alamat_pengiriman: shippingAddress,
      },
    });

    if (updatedOrder.count === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Order placed successfully!",
      count: updatedOrder.count,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
