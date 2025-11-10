// file: app/konsultasi/[id_konsultasi]/page.jsx
"use client";

import { useEffect, useState, useRef } from "react";
// --- PERBAIKAN DI SINI ---
import { useParams, useRouter } from "next/navigation";
import Link from "next/link"; // Link diimpor dari next/link
// --- AKHIR PERBAIKAN ---
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Loading from "@/components/Loading";
import { SendHorizonal, MessageSquarePlus } from "lucide-react";

// --- SUB-KOMPONEN UNTUK SIDEBAR ---
const KonsultasiSidebarItem = ({ konsultasi, isActive }) => {
  const lastMessage = konsultasi.pesan?.[0]?.konten || "Tidak ada pesan.";
  const lastUpdate = new Date(konsultasi.diperbaruiPada).toLocaleDateString(
    "id-ID",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  );

  const activeClasses = isActive
    ? "bg-gray-200 border-l-4 border-black"
    : "hover:bg-gray-100";

  return (
    <Link
      href={`/konsultasi/${konsultasi.id_konsultasi}`}
      className="block w-full"
    >
      <div
        className={`p-4 border-b cursor-pointer transition ${activeClasses}`}
      >
        <div className="flex justify-between items-start">
          <p className="text-sm font-semibold text-gray-800 truncate pr-2">
            {konsultasi.subjek}
          </p>
          <p className="text-xs text-gray-500 flex-shrink-0">{lastUpdate}</p>
        </div>
        <p className="text-xs text-gray-500 truncate mt-1">{lastMessage}</p>
      </div>
    </Link>
  );
};

// --- KOMPONEN UTAMA ---
const ChatDetailPage = () => {
  const router = useRouter();
  const { id_konsultasi } = useParams();
  const { user } = useUser();

  // State untuk list di sidebar dan chat yang aktif
  const [konsultasiList, setKonsultasiList] = useState([]);
  const [activeKonsultasi, setActiveKonsultasi] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk form input
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const chatEndRef = useRef(null);

  // --- EFEK & FUNGSI FETCH DATA ---
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        // 1. Ambil daftar semua konsultasi untuk sidebar
        const listResponse = await axios.get("/api/konsultasi");
        setKonsultasiList(listResponse.data);

        // 2. Ambil detail konsultasi yang aktif
        if (id_konsultasi) {
          const detailResponse = await axios.get(
            `/api/konsultasi/${id_konsultasi}`
          );
          setActiveKonsultasi(detailResponse.data);
        }
      } catch (error) {
        console.error("Gagal mengambil data konsultasi:", error);
        toast.error("Gagal memuat data percakapan.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchAllData();
  }, [id_konsultasi]); // Re-fetch saat ID di URL berubah

  // Scroll ke bawah setiap kali ada pesan baru
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeKonsultasi?.pesan]);

  // --- FUNGSI HANDLER ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending || !activeKonsultasi) return;

    setIsSending(true);
    const tempMessage = {
      konten: newMessage,
      id_pengirim: user.id,
      dikirimPada: new Date().toISOString(),
    };

    // Optimistic UI update
    setActiveKonsultasi((prev) => ({
      ...prev,
      pesan: [...prev.pesan, tempMessage],
    }));
    setNewMessage("");

    try {
      await axios.post(`/api/konsultasi/${id_konsultasi}/pesan`, {
        konten: newMessage,
      });
      // Re-fetch untuk sinkronisasi, terutama untuk timestamp dari server
      const detailResponse = await axios.get(
        `/api/konsultasi/${id_konsultasi}`
      );
      setActiveKonsultasi(detailResponse.data);

      // Update juga list di sidebar agar pesan terakhirnya terupdate
      const listResponse = await axios.get("/api/konsultasi");
      setKonsultasiList(listResponse.data);
    } catch (error) {
      console.error("Gagal mengirim pesan:", error);
      toast.error("Gagal mengirim pesan.");
      // Rollback jika gagal
      setActiveKonsultasi((prev) => ({
        ...prev,
        pesan: prev.pesan.filter(
          (p) => p.dikirimPada !== tempMessage.dikirimPada
        ),
      }));
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading && !activeKonsultasi) {
    return <Loading />;
  }

  const isChatClosed = activeKonsultasi?.status === "DITUTUP";

  return (
    <>
      <Navbar />
      <div className="h-[calc(100vh-80px)] flex bg-white border-t">
        {/* Sidebar Konsultasi */}
        <aside className="w-full md:w-1/3 lg:w-1/4 h-full flex flex-col border-r bg-gray-50">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="font-semibold text-lg">Percakapan</h2>
            <button
              onClick={() => router.push("/konsultasi/baru")}
              className="p-2 rounded-md hover:bg-gray-200 transition"
              title="Mulai Konsultasi Baru"
            >
              <MessageSquarePlus className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-grow overflow-y-auto">
            {konsultasiList.length > 0 ? (
              konsultasiList.map((item) => (
                <KonsultasiSidebarItem
                  key={item.id_konsultasi}
                  konsultasi={item}
                  isActive={item.id_konsultasi === parseInt(id_konsultasi)}
                />
              ))
            ) : (
              <p className="p-4 text-sm text-gray-500">Tidak ada percakapan.</p>
            )}
          </div>
        </aside>

        {/* Area Chat Utama */}
        <main className="flex-1 h-full flex flex-col">
          {activeKonsultasi ? (
            <>
              {/* Header Chat */}
              <div className="flex-shrink-0 bg-white border-b p-4">
                <h2 className="font-semibold text-gray-800">
                  {activeKonsultasi.subjek}
                </h2>
                <p className="text-sm text-gray-500">
                  Status:{" "}
                  <span className="font-medium">{activeKonsultasi.status}</span>
                </p>
              </div>

              {/* Area Pesan */}
              <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-100/50">
                {activeKonsultasi.pesan.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      msg.id_pengirim === user?.id
                        ? "justify-end"
                        : "justify-start"
                    } w-full`}
                  >
                    <div
                      className={`max-w-md md:max-w-lg p-3 rounded-xl ${
                        msg.id_pengirim === user?.id
                          ? "bg-black text-white"
                          : "bg-white text-gray-800 border"
                      }`}
                    >
                      <p className="text-sm break-words">{msg.konten}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.id_pengirim === user?.id
                            ? "text-gray-300"
                            : "text-gray-500"
                        } text-right`}
                      >
                        {new Date(msg.dikirimPada).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="flex-shrink-0 bg-white border-t p-4">
                {isChatClosed ? (
                  <div className="text-center text-sm text-gray-500 bg-gray-100 p-3 rounded-lg">
                    Percakapan ini telah ditutup oleh Admin.
                  </div>
                ) : (
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-3"
                  >
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Ketik pesan Anda..."
                      className="w-full px-4 py-2 bg-gray-100 border border-transparent rounded-full focus:ring-2 focus:ring-black focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !newMessage.trim()}
                      className="p-3 bg-black text-white rounded-full hover:bg-black/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <SendHorizonal className="h-5 w-5" />
                    </button>
                  </form>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <p>Pilih percakapan dari sisi kiri untuk memulai.</p>
            </div>
          )}
        </main>
      </div>
    </>
  );
};

export default ChatDetailPage;
