"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Loading from "@/components/Loading";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import axios from "axios"; // Diperlukan untuk upload file
import { toast } from "react-hot-toast"; // Diperlukan untuk notifikasi
import { UploadCloud, CheckCircle } from "lucide-react";

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

// Komponen Status diperbarui untuk mencakup status baru
const OrderStatusBadge = ({ status }) => {
  const statusStyles = {
    MENUNGGU_PEMBAYARAN: "bg-yellow-100 text-yellow-800",
    MENUNGGU_KONFIRMASI: "bg-blue-100 text-blue-800",
    DIPROSES: "bg-purple-100 text-purple-800",
    DIKIRIM: "bg-indigo-100 text-indigo-800",
    SELESAI: "bg-green-100 text-green-800",
    DIBATALKAN: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${
        statusStyles[status] || "bg-gray-100 text-gray-800"
      }`}
    >
      {status.replace(/_/g, " ").toLowerCase()}
    </span>
  );
};

const OrderDetailPage = () => {
  const { id: pesananId } = useParams();
  const [pesanan, setPesanan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State baru untuk form upload
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchPesananDetail = async () => {
    if (!pesananId) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/pesanan/${pesananId}`);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Gagal memuat detail pesanan.");
      }
      const data = await res.json();
      setPesanan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPesananDetail();
  }, [pesananId]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Fungsi untuk menangani upload bukti pembayaran
  const handleUploadBukti = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Silakan pilih file bukti pembayaran terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Mengunggah bukti pembayaran...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("pesananId", pesananId);

    try {
      // Asumsi Anda memiliki endpoint untuk upload file.
      // Endpoint ini harusnya mengembalikan URL file yang diupload.
      const response = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { url } = response.data; // URL bukti pembayaran dari server

      // Update pesanan dengan URL bukti pembayaran dan status baru
      await axios.put(`/api/pesanan/${pesananId}/konfirmasi-pembayaran`, {
        buktiPembayaranUrl: url,
      });

      toast.success("Bukti pembayaran berhasil diunggah!", { id: toastId });
      // Muat ulang data pesanan untuk menampilkan status terbaru
      fetchPesananDetail();
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Gagal mengunggah bukti pembayaran.", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  if (loading) return <Loading />;
  if (error)
    return <div className="text-center text-red-500 p-10">{error}</div>;
  if (!pesanan)
    return <div className="text-center p-10">Pesanan tidak ditemukan.</div>;

  const produkTerkait = pesanan.produk || pesanan.customProduk;
  const isCustom = !!pesanan.customProduk;

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen">
        <div className="px-6 md:px-16 lg:px-32 py-10">
          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">
                  Detail Pesanan #{pesanan.id_pesanan}
                </h1>
                <p className="text-sm text-gray-500">
                  Dipesan pada{" "}
                  {new Date(pesanan.tanggal).toLocaleDateString("id-ID", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <OrderStatusBadge status={pesanan.status} />
              </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Kolom Kiri: Rincian Produk & Harga */}
              <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border">
                <h2 className="text-lg font-semibold mb-4">Rincian Produk</h2>
                <div className="flex items-start space-x-4">
                  <img
                    src={
                      produkTerkait?.imageUrl ||
                      "https://placehold.co/100x100/EEE/31343C?text=Produk"
                    }
                    alt={produkTerkait?.nama_produk || "Produk Kustom"}
                    width={100}
                    height={100}
                    className="rounded-md object-cover border"
                  />
                  <div className="flex-1">
                    <p className="font-bold">
                      {produkTerkait?.nama_produk || "Batik Kustom"}
                    </p>
                    {isCustom && (
                      <ul className="text-sm text-gray-600 mt-1 list-disc list-inside">
                        <li>Motif: {pesanan.customProduk.motif.nama_motif}</li>
                        <li>Bahan: {pesanan.customProduk.bahan.nama_bahan}</li>
                        <li>Warna: {pesanan.customProduk.warna.nama_warna}</li>
                      </ul>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Kuantitas: {pesanan.kuantitas}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {formatCurrency(pesanan.total_harga)}
                  </p>
                </div>
                <div className="border-t my-6"></div>
                <h2 className="text-lg font-semibold mb-4">
                  Ringkasan Pembayaran
                </h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatCurrency(pesanan.total_harga)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ongkos Kirim</span>
                    <span>Gratis</span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
                    <span>Total</span>
                    <span>{formatCurrency(pesanan.total_harga)}</span>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Info Pengiriman & Aksi */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h2 className="text-lg font-semibold mb-4">
                    Informasi Pengiriman
                  </h2>
                  <div className="space-y-1 text-sm">
                    <p className="font-bold">{pesanan.user.nama_pelanggan}</p>
                    <p className="text-gray-600">
                      {pesanan.alamat_pengiriman || "Alamat belum diatur."}
                    </p>
                  </div>
                </div>

                {/* --- BAGIAN BARU UNTUK PEMBAYARAN --- */}
                {pesanan.status === "MENUNGGU_PEMBAYARAN" && (
                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-lg font-semibold mb-2">
                      Instruksi Pembayaran
                    </h2>
                    <div className="text-sm text-gray-600 bg-blue-50 p-4 rounded-md space-y-2">
                      <p>Silakan lakukan transfer ke rekening berikut:</p>
                      <p className="font-semibold">
                        Bank BCA:{" "}
                        <span className="font-mono">1234-567-890</span>
                      </p>
                      <p className="font-semibold">
                        Atas Nama:{" "}
                        <span className="font-mono">PT Wanabatik</span>
                      </p>
                      <p className="mt-2">
                        Jumlah yang harus dibayar:{" "}
                        <strong className="text-black">
                          {formatCurrency(pesanan.total_harga)}
                        </strong>
                      </p>
                    </div>
                    <form
                      onSubmit={handleUploadBukti}
                      className="mt-4 space-y-4"
                    >
                      <h3 className="font-semibold text-md">
                        Unggah Bukti Pembayaran
                      </h3>
                      <div>
                        <label
                          htmlFor="file-upload"
                          className="flex items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none"
                        >
                          {file ? (
                            <span className="text-green-600 flex items-center gap-2">
                              <CheckCircle size={20} /> {file.name}
                            </span>
                          ) : (
                            <span className="flex items-center space-x-2">
                              <UploadCloud
                                size={20}
                                className="text-gray-500"
                              />
                              <span className="font-medium text-gray-600">
                                Klik untuk memilih file
                              </span>
                            </span>
                          )}
                          <input
                            id="file-upload"
                            name="file-upload"
                            type="file"
                            className="hidden"
                            onChange={handleFileChange}
                            accept="image/*"
                          />
                        </label>
                      </div>
                      <button
                        type="submit"
                        disabled={isUploading || !file}
                        className="w-full bg-black text-white py-2.5 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUploading
                          ? "Mengunggah..."
                          : "Konfirmasi Pembayaran"}
                      </button>
                    </form>
                  </div>
                )}

                {/* Tampilkan bukti jika sudah diupload */}
                {pesanan.buktiPembayaranUrl && (
                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-lg font-semibold mb-4">
                      Bukti Pembayaran
                    </h2>
                    <a
                      href={pesanan.buktiPembayaranUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={pesanan.buktiPembayaranUrl}
                        alt="Bukti Pembayaran"
                        className="rounded-md w-full object-cover border hover:opacity-80 transition"
                      />
                    </a>
                    {pesanan.status === "MENUNGGU_KONFIRMASI" && (
                      <p className="text-sm text-center text-blue-700 bg-blue-50 p-3 mt-4 rounded-md">
                        Bukti pembayaran Anda sedang kami periksa.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrderDetailPage;
