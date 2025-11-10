"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import Loading from "@/components/Loading";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const OrdersPage = () => {
  const { user, isSignedIn } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSignedIn && user) {
      const fetchOrders = async () => {
        setLoading(true);

        try {
          const res = await fetch("/api/pesanan");
          if (!res.ok) throw new Error("Gagal memuat pesanan.");
          const allOrders = await res.json();
          const userOrders = allOrders.filter(
            (order) => order.id_pelanggan === user.id
          );
          setOrders(userOrders);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user, isSignedIn]);

  if (loading) return <Loading />;
  if (!isSignedIn)
    return (
      <div className="text-center p-10">
        Silakan login untuk melihat riwayat pesanan Anda.
      </div>
    );

  return (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 py-10">
        <div className="">
          <h1 className="text-3xl font-bold mb-6">Riwayat Pesanan Saya</h1>
          <div className="space-y-4">
            {orders.length > 0 ? (
              orders.map((order) => (
                <Link
                  href={`/pesanan/${order.id_pesanan}`}
                  key={order.id_pesanan}
                  className="block bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">Order #{order.id_pesanan}</p>
                      <p className="text-sm text-gray-500">
                        Tanggal:{" "}
                        {new Date(order.tanggal).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(order.total_harga)}
                      </p>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          order.status === "pending"
                            ? "bg-yellow-200 text-yellow-800"
                            : order.status === "paid"
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-200 text-gray-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <p>Anda belum memiliki riwayat pesanan.</p>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrdersPage;
