"use client";
import React, { useEffect, useState } from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Loading from "@/components/Loading";
import toast from "react-hot-toast";
import Link from "next/link";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  const formatStatus = (status) => {
    if (!status) return "N/A";
    return status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/order");
        if (!response.ok) throw new Error("Failed to fetch orders");
        const data = await response.json();
        setOrders(data);
      } catch (error) {
        console.error(error);
        toast.error("Could not load your order history.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <>
      <Navbar />
      <div className="flex flex-col justify-between px-6 md:px-16 lg:px-32 py-6 min-h-screen">
        <div className="space-y-5">
          <h2 className="text-2xl font-medium mt-6">My Orders</h2>
          {loading ? (
            <Loading />
          ) : (
            <div className="border-t border-gray-300 text-sm">
              {orders.length > 0 ? (
                orders.map((order) => (
                  <Link
                    href={`/pesanan/${order.order_id}`}
                    key={order.id}
                    className="grid grid-cols-1 md:grid-cols-[2fr_1fr] lg:grid-cols-[3fr_2fr_1fr_1fr] gap-5 items-start p-5 border-b border-gray-300"
                  >
                    <div className="flex gap-4">
                      <Image
                        className="w-16 h-16 object-contain self-start"
                        src={assets.box_icon}
                        alt="box_icon"
                      />
                      <p className="flex flex-col gap-1">
                        <span className="font-medium text-base">
                          {/* Use the correct field names: produk.nama_produk */}
                          {order.items
                            .map(
                              (item) =>
                                `${
                                  item?.produk?.nama_produk ?? "Produk Kustom"
                                } x ${item.kuantitas}`
                            )
                            .join(", ")}
                        </span>
                        <span>Items: {order.items.length}</span>
                      </p>
                    </div>
                    <div>
                      {/* Display the address as a simple string */}
                      <p className="font-medium">Shipping Address</p>
                      <p className="text-gray-600">{order.address}</p>
                    </div>
                    <p className="font-medium my-auto text-base">
                      {formatRupiah(order.totalAmount)}
                    </p>
                    <div>
                      <p className="flex flex-col gap-1">
                        <span>
                          Date:{" "}
                          {new Date(order.date).toLocaleDateString("id-ID")}
                        </span>
                        {/* Make the status dynamic */}
                        <span className="font-medium">
                          Status: {formatStatus(order.status)}
                        </span>
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-center py-10 text-gray-600">
                  You have no past orders.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default MyOrders;
