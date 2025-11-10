"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NewKonsultasiPage = () => {
  const router = useRouter();
  const [subjek, setSubjek] = useState("");
  const [konten, setKonten] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subjek.trim() || !konten.trim()) {
      toast.error("Judul dan isi pesan tidak boleh kosong.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Mengirim konsultasi...");

    try {
      const response = await axios.post("/api/konsultasi", { subjek, konten });
      toast.success("Konsultasi berhasil dimulai!", { id: toastId });

      router.push(`/konsultasi/${response.data.id_konsultasi}`);
    } catch (error) {
      console.error("Gagal memulai konsultasi:", error);
      toast.error("Gagal memulai konsultasi. Silakan coba lagi.", {
        id: toastId,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="px-6 md:px-16 lg:px-32 py-14 max-w-2xl mx-auto">
          <h1 className="text-3xl font-medium text-gray-800/90 mb-8 text-center">
            Mulai Konsultasi Baru
          </h1>
          <form
            onSubmit={handleSubmit}
            className="p-8 bg-white border border-gray-200 rounded-lg shadow-sm space-y-6"
          >
            <div>
              <label
                htmlFor="subjek"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Judul / Subjek
              </label>
              <input
                type="text"
                id="subjek"
                value={subjek}
                onChange={(e) => setSubjek(e.target.value)}
                placeholder="Contoh: Pertanyaan tentang bahan kain"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black"
                required
              />
            </div>
            <div>
              <label
                htmlFor="konten"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Pesan Pertama Anda
              </label>
              <textarea
                id="konten"
                value={konten}
                onChange={(e) => setKonten(e.target.value)}
                rows={6}
                placeholder="Tuliskan pertanyaan atau detail yang ingin Anda diskusikan di sini..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-black focus:border-black"
                required
              />
            </div>
            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                disabled={isSubmitting}
                className="px-6 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 transition disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-black text-white rounded-md hover:bg-black/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Mengirim..." : "Kirim"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default NewKonsultasiPage;
