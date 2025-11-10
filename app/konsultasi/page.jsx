"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Loading from "@/components/Loading";
import { MessageSquarePlus, ChevronRight } from "lucide-react";

const KonsultasiItem = ({ konsultasi }) => {
  const router = useRouter();
  const lastMessage = konsultasi.pesan?.[0]?.konten || "Tidak ada pesan.";
  const lastUpdate = new Date(konsultasi.diperbaruiPada).toLocaleString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  const getStatusChip = (status) => {
    switch (status) {
      case "MENUNGGU_ADMIN":
        return (
          <span className="text-xs font-medium text-yellow-800 bg-yellow-100 px-2.5 py-0.5 rounded-full">
            Menunggu Admin
          </span>
        );
      case "DIBUKA":
        return (
          <span className="text-xs font-medium text-green-800 bg-green-100 px-2.5 py-0.5 rounded-full">
            Dibuka
          </span>
        );
      case "DITUTUP":
        return (
          <span className="text-xs font-medium text-gray-800 bg-gray-100 px-2.5 py-0.5 rounded-full">
            Ditutup
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <li
      onClick={() => router.push(`/konsultasi/${konsultasi.id_konsultasi}`)}
      className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition cursor-pointer"
    >
      <div className="flex-grow">
        <div className="flex items-center gap-3 mb-1">
          <p className="text-base font-semibold text-gray-800">
            {konsultasi.subjek}
          </p>
          {getStatusChip(konsultasi.status)}
        </div>
        <p className="text-sm text-gray-500 truncate pr-4">{lastMessage}</p>
        <p className="text-xs text-gray-400 mt-2">
          Update terakhir: {lastUpdate}
        </p>
      </div>
      <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
    </li>
  );
};

const KonsultasiPage = () => {
  const router = useRouter();
  const [konsultasiList, setKonsultasiList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchKonsultasi = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get("/api/konsultasi");
        setKonsultasiList(response.data);
      } catch (error) {
        console.error("Gagal mengambil data konsultasi:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchKonsultasi();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        <div className="px-6 md:px-16 lg:px-32 py-14 max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-medium text-gray-800/90">
              Pusat Konsultasi
            </h1>
            <button
              onClick={() => router.push("/konsultasi/baru")}
              className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-black/80 transition"
            >
              <MessageSquarePlus className="h-5 w-5" />
              <span>Mulai Konsultasi</span>
            </button>
          </div>

          {konsultasiList.length > 0 ? (
            <ul className="space-y-4">
              {konsultasiList.map((item) => (
                <KonsultasiItem key={item.id_konsultasi} konsultasi={item} />
              ))}
            </ul>
          ) : (
            <div className="text-center py-20 bg-white border-2 border-dashed rounded-lg">
              <p className="text-gray-500">
                Anda belum memiliki riwayat konsultasi.
              </p>
              <p className="text-gray-400 text-sm mt-1">
                Klik "Mulai Konsultasi" untuk bertanya pada kami.
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default KonsultasiPage;
