"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import { toast } from "react-hot-toast";
import axios from "axios";
import {
  ArrowLeft,
  User,
  ShoppingCart,
  Truck,
  Check,
  X,
  Paperclip,
} from "lucide-react";

// Helper untuk format mata uang
const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

// --- PERBAIKAN: Definisikan statusInfo di luar komponen agar bisa di-share ---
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

// Komponen Badge Status yang diperbarui
const OrderStatusBadge = ({ status }) => {
  const currentStatus = statusInfo[status] || {
    text: status,
    color: "bg-gray-100 text-gray-800",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-medium ${currentStatus.color}`}
    >
      {currentStatus.text}
    </span>
  );
};

const DetailPesananAdmin = () => {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  const fetchOrderDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await axios.get(`/api/pesanan/${id}`);
      setOrder(response.data);
      setStatus(response.data.status || "");
    } catch (error) {
      toast.error("Gagal memuat detail pesanan.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const handleUpdateStatus = async (newStatus) => {
    const toastId = toast.loading(
      `Memperbarui status menjadi ${newStatus
        .replace("_", " ")
        .toLowerCase()}...`
    );
    try {
      await axios.put(`/api/pesanan/${id}`, { status: newStatus });
      toast.success("Status berhasil diperbarui!", { id: toastId });
      // Muat ulang data untuk menampilkan perubahan
      fetchOrderDetails();
    } catch (error) {
      toast.error("Gagal memperbarui status.", { id: toastId });
      console.error(error);
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center w-full h-full">
        <Loading />
      </div>
    );
  if (!order) return <div className="p-10">Pesanan tidak ditemukan.</div>;

  const produkTerkait = order.produk || order.customProduk;
  const isCustom = !!order.customProduk;

  return (
    <div className="p-4 md:p-8 w-full bg-gray-50 min-h-screen">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors mb-6 font-medium"
      >
        <ArrowLeft size={20} />
        Kembali ke Daftar Pesanan
      </button>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gray-800 p-6 text-white">
          <div className="flex flex-col md:flex-row justify-between md:items-center">
            <h1 className="text-2xl font-bold">
              Detail Pesanan #{order.id_pesanan}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-gray-300 mt-1">
            Tanggal:{" "}
            {new Date(order.tanggal).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom Kiri: Info & Produk */}
          <div className="lg:col-span-2 space-y-6">
            {/* --- BAGIAN BARU: KONFIRMASI PEMBAYARAN --- */}
            {order.status === "MENUNGGU_KONFIRMASI" && (
              <div className="border-2 border-blue-500 rounded-lg p-5 bg-blue-50">
                <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
                  <Paperclip size={20} /> Konfirmasi Pembayaran
                </h3>
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="flex-shrink-0">
                    <p className="text-sm font-medium text-gray-600 mb-2">
                      Bukti Pembayaran:
                    </p>
                    <a
                      href={order.buktiPembayaranUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={order.buktiPembayaranUrl}
                        alt="Bukti Pembayaran"
                        className="w-48 h-48 object-cover rounded-md border-2 border-gray-300 hover:opacity-80 transition"
                      />
                    </a>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 mb-4">
                      Pelanggan telah mengunggah bukti pembayaran. Silakan
                      verifikasi dan konfirmasi pesanan.
                    </p>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => handleUpdateStatus("DIPROSES")}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition w-full"
                      >
                        <Check size={18} /> Setujui
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateStatus("MENUNGGU_PEMBAYARAN")
                        }
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition w-full"
                      >
                        <X size={18} /> Tolak
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Detail Produk */}
            <div className="border border-gray-200 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-3 mb-4 flex items-center gap-2">
                <ShoppingCart size={20} /> Detail Produk
              </h3>
              <div className="flex items-start space-x-4">
                <img
                  src={
                    produkTerkait?.imageUrl ||
                    "https://placehold.co/100x100/EEE/31343C?text=Produk"
                  }
                  alt={produkTerkait?.nama_produk || "Produk Kustom"}
                  width={80}
                  height={80}
                  className="rounded-md object-cover border"
                />
                <div className="flex-1">
                  <p className="font-semibold">
                    {produkTerkait?.nama_produk || "Batik Kustom"}
                  </p>
                  {isCustom && (
                    <ul className="text-xs text-gray-600 mt-1 list-disc list-inside">
                      <li>Motif: {order.customProduk.motif.nama_motif}</li>
                      <li>Bahan: {order.customProduk.bahan.nama_bahan}</li>
                      <li>Warna: {order.customProduk.warna.nama_warna}</li>
                    </ul>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    Kuantitas: {order.kuantitas}
                  </p>
                </div>
              </div>
            </div>

            {/* Informasi Pelanggan */}
            <div className="border border-gray-200 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-3 mb-4 flex items-center gap-2">
                <User size={20} /> Informasi Pelanggan
              </h3>
              <div className="space-y-2 text-sm">
                <p>
                  <strong className="font-medium text-gray-600 w-24 inline-block">
                    Nama:
                  </strong>{" "}
                  {order.user?.nama_pelanggan}
                </p>
                <p>
                  <strong className="font-medium text-gray-600 w-24 inline-block">
                    Email:
                  </strong>{" "}
                  {order.user?.email_pelanggan}
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Pengiriman & Status */}
          <div className="lg:col-span-1 space-y-6">
            {/* Informasi Pengiriman */}
            <div className="border border-gray-200 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-gray-800 border-b pb-3 mb-4 flex items-center gap-2">
                <Truck size={20} /> Alamat Pengiriman
              </h3>
              <p className="text-sm text-gray-700">
                {order.alamat_pengiriman || "Tidak ada alamat."}
              </p>
            </div>

            {/* Ringkasan Harga */}
            <div className="border border-gray-200 rounded-lg p-5">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Ringkasan Harga
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatCurrency(order.total_harga)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ongkos Kirim</span>
                  <span>Gratis</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
                  <span>Total</span>
                  <span>{formatCurrency(order.total_harga)}</span>
                </div>
              </div>
            </div>

            {/* Update Status Form */}
            <div className="border border-gray-200 rounded-lg p-5">
              <div className="flex flex-col gap-4">
                <label htmlFor="status" className="text-gray-700 font-medium">
                  Update Status Pesanan:
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                >
                  {/* --- PERBAIKAN: Gunakan objek statusInfo yang sudah di-share --- */}
                  {Object.keys(statusInfo).map((s) => (
                    <option key={s} value={s}>
                      {statusInfo[s].text}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleUpdateStatus(status)}
                  className="w-full px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-black transition-colors"
                >
                  Simpan Perubahan Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailPesananAdmin;
