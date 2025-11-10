// file: app/admin/laporan/page.jsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import { toast } from "react-hot-toast";
import axios from "axios";
import { Download, Eye } from "lucide-react";

// --- Helpers & Shared Components ---

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const statusInfo = {
  MENUNGGU_PEMBAYARAN: {
    text: "Menunggu Pembayaran",
    color: "bg-yellow-100 text-yellow-800",
  },
  MENUNGGU_KONFIRMASI: {
    text: "Menunggu Konfirmasi",
    color: "bg-blue-100 text-blue-800",
  },
  DIPROSES: { text: "Diproses", color: "bg-purple-100 text-purple-800" },
  DIKIRIM: { text: "Dikirim", color: "bg-indigo-100 text-indigo-800" },
  SELESAI: { text: "Selesai", color: "bg-green-100 text-green-800" },
  DIBATALKAN: { text: "Dibatalkan", color: "bg-red-100 text-red-800" },
};

const OrderStatusBadge = ({ status }) => {
  const currentStatus = statusInfo[status] || {
    text: status,
    color: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-medium ${currentStatus.color}`}
    >
      {currentStatus.text}
    </span>
  );
};

const LaporanPage = () => {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // Panggil API admin yang baru
        const response = await axios.get("/api/admin/order");
        setOrders(response.data);
      } catch (error) {
        toast.error("Gagal memuat daftar pesanan.");
        console.error(error);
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
      "Status",
      "Kuantitas",
      "Total Belanja (IDR)",
    ];
    const rows = orders.map((order) => [
      order.id_pesanan,
      new Date(order.tanggal).toLocaleDateString("id-ID"),
      `"${order.user?.nama_pelanggan || "N/A"}"`, // Handle comma in name
      order.status,
      order.kuantitas,
      order.total_harga || 0,
    ]);

    const csvContent = [header, ...rows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: "text/csv;charset=utf-8;",
    }); // Add BOM for Excel
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `laporan_pesanan_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleViewDetails = (orderId) => {
    // Arahkan ke path admin yang benar
    router.push(`/admin/orders/${orderId}`);
  };

  if (loading) return <Loading />;

  return (
    <div className="flex-1 min-h-screen bg-gray-100/50">
      <div className="w-full md:p-10 p-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">
            Laporan Pesanan
          </h2>
          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-black transition text-sm font-medium"
          >
            <Download size={16} />
            Unduh CSV
          </button>
        </div>

        {/* Tabel Laporan */}
        <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b text-gray-600">
              <tr>
                <th className="p-4 font-semibold">ID Pesanan</th>
                <th className="p-4 font-semibold">Tanggal</th>
                <th className="p-4 font-semibold">Pembeli</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Total</th>
                <th className="p-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr
                    key={order.id_pesanan}
                    className="border-b hover:bg-gray-50/50"
                  >
                    <td className="p-4 font-mono text-gray-700">
                      #{order.id_pesanan}
                    </td>
                    <td className="p-4 text-gray-700">
                      {new Date(order.tanggal).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-4 font-medium text-gray-800">
                      {order.user?.nama_pelanggan || "Tidak diketahui"}
                    </td>
                    <td className="p-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="p-4 font-semibold text-gray-800 text-right">
                      {formatCurrency(order.total_harga)}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleViewDetails(order.id_pesanan)}
                        className="text-blue-600 hover:underline flex items-center gap-1 mx-auto"
                      >
                        <Eye size={16} />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-16 text-gray-500">
                    Tidak ada pesanan yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LaporanPage;
