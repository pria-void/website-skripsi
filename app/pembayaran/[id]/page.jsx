"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Loading from "@/components/Loading";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import axios from "axios";
import { toast } from "react-hot-toast";
import { UploadCloud, CheckCircle, Banknote } from "lucide-react";

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const PaymentPage = () => {
  const { id: pesananId } = useParams();
  const router = useRouter();
  const [pesanan, setPesanan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State untuk form
  const [alamat, setAlamat] = useState("");
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (pesananId) {
      const fetchPesanan = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/pesanan/${pesananId}`);
          if (!res.ok) throw new Error("Gagal memuat detail pesanan.");
          const data = await res.json();
          setPesanan(data);
          // Set alamat awal dari data pesanan atau profil user
          setAlamat(
            data.alamat_pengiriman || data.user?.alamat_pelanggan || ""
          );
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchPesanan();
    }
  }, [pesananId]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!alamat.trim()) {
      toast.error("Alamat pengiriman tidak boleh kosong.");
      return;
    }
    if (!file) {
      toast.error("Silakan unggah bukti pembayaran.");
      return;
    }

    setIsProcessing(true);
    const toastId = toast.loading("Memproses pesanan Anda...");

    try {
      // 1. Upload file bukti pembayaran
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const { url: buktiPembayaranUrl } = uploadRes.data;

      // 2. Konfirmasi pesanan dengan alamat dan URL bukti
      await axios.put(`/api/pesanan/${pesananId}/checkout`, {
        alamat_pengiriman: alamat,
        buktiPembayaranUrl: buktiPembayaranUrl,
      });

      toast.success("Pesanan berhasil dibuat! Menunggu konfirmasi admin.", {
        id: toastId,
        duration: 4000,
      });
      router.push(`/pesanan/${pesananId}`); // Arahkan ke halaman detail pesanan
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error("Gagal memproses pesanan. Silakan coba lagi.", {
        id: toastId,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return <Loading />;
  if (error)
    return <div className="text-center text-red-500 p-10">{error}</div>;
  if (!pesanan)
    return <div className="text-center p-10">Pesanan tidak ditemukan.</div>;

  const produkTerkait = pesanan.produk || pesanan.customProduk;

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen">
        <div className="px-6 md:px-16 lg:px-32 py-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold">
                Konfirmasi Pesanan & Pembayaran
              </h1>
              <p className="text-gray-500 mt-1">
                Satu langkah lagi untuk menyelesaikan pesanan Anda.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Kolom Kiri: Instruksi & Upload */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h3 className="text-lg font-semibold mb-4">
                    1. Alamat Pengiriman
                  </h3>
                  <textarea
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    rows={4}
                    placeholder="Masukkan alamat lengkap Anda di sini..."
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                  <h3 className="text-lg font-semibold mb-4">
                    2. Instruksi Pembayaran
                  </h3>
                  <div className="text-sm text-gray-600 bg-blue-50 p-4 rounded-md space-y-2 mb-4">
                    <p>
                      Silakan lakukan transfer sejumlah{" "}
                      <strong className="text-black">
                        {formatCurrency(pesanan.total_harga)}
                      </strong>{" "}
                      ke rekening berikut:
                    </p>
                    <p className="font-semibold flex items-center gap-2">
                      <Banknote size={16} /> Bank BCA:{" "}
                      <span className="font-mono">1234-567-890</span> (a/n PT
                      Wanabatik)
                    </p>
                  </div>
                  <h4 className="font-semibold text-md">
                    Unggah Bukti Pembayaran
                  </h4>
                  <label
                    htmlFor="file-upload"
                    className="mt-2 flex items-center justify-center w-full h-32 px-4 transition bg-white border-2 border-gray-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none"
                  >
                    {file ? (
                      <span className="text-green-600 flex items-center gap-2">
                        <CheckCircle size={20} /> {file.name}
                      </span>
                    ) : (
                      <span className="flex items-center space-x-2">
                        <UploadCloud size={20} className="text-gray-500" />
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
              </div>

              {/* Kolom Kanan: Ringkasan Pesanan */}
              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-lg shadow-sm border sticky top-24">
                  <h3 className="text-lg font-semibold mb-4">
                    Ringkasan Pesanan
                  </h3>
                  <div className="flex items-start space-x-4">
                    <img
                      src={
                        produkTerkait?.imageUrl ||
                        "https://placehold.co/80x80/EEE/31343C?text=Batik"
                      }
                      alt={produkTerkait?.nama_produk}
                      width={80}
                      height={80}
                      className="rounded-md object-cover border"
                    />
                    <div>
                      <p className="font-semibold text-sm">
                        {produkTerkait?.nama_produk || "Batik Kustom"}
                      </p>
                      <p className="text-sm text-gray-500">
                        Kuantitas: {pesanan.kuantitas}
                      </p>
                    </div>
                  </div>
                  <div className="border-t my-4"></div>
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
                  <button
                    onClick={handleSubmit}
                    disabled={isProcessing}
                    className="mt-6 w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? "Memproses..." : "Selesaikan Pesanan"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PaymentPage;
