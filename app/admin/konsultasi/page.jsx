// file: app/admin/konsultasi/page.jsx
"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "@/components/Loading";
import { SendHorizonal, CheckCircle, Clock, XCircle } from "lucide-react";

// --- KOMPONEN UTAMA ---
const AdminKonsultasiPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();

  // State
  const [konsultasiList, setKonsultasiList] = useState([]);
  const [activeKonsultasi, setActiveKonsultasi] = useState(null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const chatEndRef = React.useRef(null);

  // Mengambil filter status dari URL, default ke 'MENUNGGU_ADMIN'
  const statusFilter = searchParams.get("status") || "MENUNGGU_ADMIN";
  const activeKonsultasiId = searchParams.get("id");

  // --- FUNGSI FETCH DATA ---
  const fetchKonsultasiList = async (filter) => {
    setIsLoadingList(true);
    try {
      const response = await axios.get(
        `/api/admin/konsultasi?status=${filter}`
      );
      setKonsultasiList(response.data);
    } catch (error) {
      toast.error("Gagal memuat daftar konsultasi.");
      console.error("Fetch list error:", error);
    } finally {
      setIsLoadingList(false);
    }
  };

  const fetchActiveChat = async (id) => {
    if (!id) {
      setActiveKonsultasi(null);
      return;
    }
    setIsLoadingChat(true);
    try {
      // API ini akan mengambil chat dan otomatis mengassign admin jika belum ada
      const response = await axios.get(`/api/admin/konsultasi/${id}`);
      console.log("RES", response);
      setActiveKonsultasi(response.data);
    } catch (error) {
      toast.error("Gagal memuat percakapan.");
      console.error("Fetch chat error:", error);
    } finally {
      setIsLoadingChat(false);
    }
  };

  useEffect(() => {
    fetchKonsultasiList(statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    fetchActiveChat(activeKonsultasiId);
  }, [activeKonsultasiId]);

  // Scroll ke bawah
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeKonsultasi?.pesan]);

  // --- FUNGSI HANDLER ---
  const handleFilterChange = (newStatus) => {
    router.push(`/admin/konsultasi?status=${newStatus}`);
  };

  const handleSelectKonsultasi = (id) => {
    router.push(`/admin/konsultasi?status=${statusFilter}&id=${id}`);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending || !activeKonsultasi) return;

    setIsSending(true);
    try {
      await axios.post(
        `/api/admin/konsultasi/${activeKonsultasi.id_konsultasi}`,
        { konten: newMessage }
      );
      setNewMessage("");
      // Re-fetch chat untuk mendapatkan pesan baru
      fetchActiveChat(activeKonsultasi.id_konsultasi);
    } catch (error) {
      toast.error("Gagal mengirim pesan.");
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!activeKonsultasi) return;
    const toastId = toast.loading("Mengubah status...");
    try {
      await axios.put(
        `/api/admin/konsultasi/${activeKonsultasi.id_konsultasi}/status`,
        { status: newStatus }
      );
      toast.success("Status berhasil diubah!", { id: toastId });
      // Refresh data
      fetchActiveChat(activeKonsultasi.id_konsultasi);
      fetchKonsultasiList(statusFilter);
    } catch (error) {
      toast.error("Gagal mengubah status.", { id: toastId });
    }
  };

  const getStatusChip = (status) => {
    const styles = {
      MENUNGGU_ADMIN: "bg-yellow-100 text-yellow-800",
      DIBUKA: "bg-green-100 text-green-800",
      DITUTUP: "bg-gray-200 text-gray-800",
    };
    return (
      <span
        className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${styles[status]}`}
      >
        {status.replace("_", " ")}
      </span>
    );
  };

  return (
    <div className="flex-1 min-h-screen flex flex-col bg-gray-100">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-4 text-xl font-semibold">Manajemen Konsultasi</h2>

        {/* Filter Buttons */}
        <div className="flex space-x-2 mb-4 border-b">
          {["MENUNGGU_ADMIN", "DIBUKA", "DITUTUP"].map((status) => (
            <button
              key={status}
              onClick={() => handleFilterChange(status)}
              className={`px-4 py-2 text-sm font-medium ${
                statusFilter === status
                  ? "border-b-2 border-black text-black"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-220px)]">
          {/* Sidebar - Daftar Konsultasi */}
          <aside className="w-full md:w-2/5 lg:w-1/3 h-full flex flex-col bg-white rounded-lg shadow-sm border">
            <div className="flex-grow overflow-y-auto">
              {isLoadingList ? (
                <Loading />
              ) : (
                <table className="min-w-full">
                  <tbody className="text-sm text-gray-600">
                    {konsultasiList.length > 0 ? (
                      konsultasiList.map((item) => (
                        <tr
                          key={item.id_konsultasi}
                          onClick={() =>
                            handleSelectKonsultasi(item.id_konsultasi)
                          }
                          className={`border-b cursor-pointer transition ${
                            parseInt(activeKonsultasiId) === item.id_konsultasi
                              ? "bg-gray-100"
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="p-3">
                            <p className="font-semibold text-gray-800 truncate">
                              {item.subjek}
                            </p>
                            <p className="text-xs truncate">
                              {item.pelanggan?.nama_pelanggan || "User"}
                            </p>
                            <p className="text-xs text-gray-400 truncate mt-1">
                              {item.pesan?.[0]?.konten}
                            </p>
                          </td>
                          <td className="p-3 text-right">
                            {getStatusChip(item.status)}
                            <p className="text-xs text-gray-400 mt-2">
                              {new Date(item.diperbaruiPada).toLocaleDateString(
                                "id-ID"
                              )}
                            </p>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="p-4 text-center text-gray-500">
                          Tidak ada konsultasi pada kategori ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </aside>

          {/* Area Chat Utama */}
          <main className="flex-1 h-full flex flex-col bg-white rounded-lg shadow-sm border">
            {isLoadingChat ? (
              <Loading />
            ) : activeKonsultasi ? (
              <>
                {/* Header Chat */}
                <div className="flex-shrink-0 border-b p-3 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {activeKonsultasi.subjek}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Dari: {activeKonsultasi.pelanggan?.nama_pelanggan}
                    </p>
                  </div>
                  {activeKonsultasi.status !== "DITUTUP" && (
                    <button
                      onClick={() => handleStatusChange("DITUTUP")}
                      className="flex items-center gap-2 px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 rounded-md"
                    >
                      <XCircle className="h-4 w-4" /> Tutup Percakapan
                    </button>
                  )}
                </div>

                {/* Area Pesan */}
                <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {activeKonsultasi.pesan.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${
                        msg.id_pengirim === user?.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-lg p-3 rounded-lg ${
                          msg.id_pengirim === user?.id
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-800"
                        }`}
                      >
                        <p className="text-sm break-words">{msg.konten}</p>
                        <p
                          className={`text-xs mt-1 ${
                            msg.id_pengirim === user?.id
                              ? "text-blue-200"
                              : "text-gray-500"
                          } text-right`}
                        >
                          {new Date(msg.dikirimPada).toLocaleTimeString(
                            "id-ID",
                            { hour: "2-digit", minute: "2-digit" }
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div className="flex-shrink-0 border-t p-3">
                  {activeKonsultasi.status === "DITUTUP" ? (
                    <div className="text-center text-sm text-gray-500 p-2">
                      Percakapan ini telah ditutup.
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
                        placeholder="Ketik balasan sebagai admin..."
                        className="w-full px-4 py-2 bg-gray-100 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isSending || !newMessage.trim()}
                        className="p-2.5 bg-black text-white rounded-md hover:bg-gray-800 transition disabled:opacity-50"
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
      </div>
    </div>
  );
};

export default AdminKonsultasiPage;
