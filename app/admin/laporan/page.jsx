"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Footer from "@/components/admin/Footer";
import Loading from "@/components/Loading";
import { useAppContext } from "@/context/AppContext";

const Laporan = () => {
  const { currency } = useAppContext();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/pesanan");
        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }
        const data = await response.json();
        setOrders(data);

        // Kalkulasi total pendapatan dari data API
        const revenue = data.reduce(
          (total, order) => total + (order.total_harga || 0),
          0
        );
        setTotalRevenue(revenue);
      } catch (error) {
        console.error(error);
        // Handle error (e.g., show a notification)
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const downloadCSV = () => {
    const header = [
      "ID Pesanan",
      "Tanggal",
      "Nama Pembeli",
      "Kuantitas",
      "Total Belanja",
    ];
    const rows = orders.map((order) => [
      order.id_pesanan,
      new Date(order.tanggal).toLocaleDateString(),
      order.user?.nama_pelanggan || "N/A",
      order.kuantitas,
      (order.total_harga || 0).toFixed(2),
    ]);

    const csvContent = [header, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `laporan_penjualan_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewDetails = (orderId) => {
    router.push(`/admin/laporan/${orderId}`);
  };

  return (
    <div className="flex-1 h-screen overflow-scroll flex flex-col justify-between text-sm">
      {loading ? (
        <Loading />
      ) : (
        <div className="md:p-10 p-4 space-y-6">
          <h2 className="text-lg font-medium">Laporan Penjualan</h2>

          {/* Ringkasan */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-orange-100 p-4 rounded-lg shadow-sm">
              <p className="text-gray-500 text-sm">Total Pendapatan</p>
              <h3 className="text-xl font-semibold">
                {currency}
                {totalRevenue.toFixed(2)}
              </h3>
            </div>
            <div className="bg-blue-100 p-4 rounded-lg shadow-sm">
              <p className="text-gray-500 text-sm">Jumlah Pesanan</p>
              <h3 className="text-xl font-semibold">{orders.length}</h3>
            </div>
            <div className="bg-green-100 p-4 rounded-lg shadow-sm">
              <p className="text-gray-500 text-sm">Rata-rata Transaksi</p>
              <h3 className="text-xl font-semibold">
                {currency}
                {(totalRevenue / (orders.length || 1)).toFixed(2)}
              </h3>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={downloadCSV}
              className="px-4 py-2 bg-orange-500 text-white text-sm rounded hover:bg-orange-600 transition"
            >
              Download Laporan CSV
            </button>
          </div>

          {/* Tabel Laporan */}
          <div className="overflow-auto rounded-md border border-gray-300">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 border-b border-gray-300">
                <tr>
                  <th className="p-3">ID Pesanan</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Nama Pembeli</th>
                  <th className="p-3">Kuantitas</th>
                  <th className="p-3">Total Belanja</th>
                  <th className="p-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id_pesanan}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <td className="p-3">#{order.id_pesanan}</td>
                    <td className="p-3">
                      {new Date(order.tanggal).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      {order.user?.nama_pelanggan || "Tidak diketahui"}
                    </td>
                    <td className="p-3">{order.kuantitas}</td>
                    <td className="p-3 font-medium">
                      {currency}
                      {(order.total_harga || 0).toFixed(2)}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => handleViewDetails(order.id_pesanan)}
                        className="text-blue-600 hover:underline"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Laporan;
