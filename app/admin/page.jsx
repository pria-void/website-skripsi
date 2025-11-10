// file: app/admin/page.jsx
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "@/components/Loading";
import {
  DollarSign,
  ShoppingCart,
  Users,
  MessageSquareWarning,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

// Komponen untuk kartu statistik
const StatCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  );
};

// Komponen utama halaman dashboard
const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Mengambil data secara paralel
        const [statsRes, ordersRes] = await Promise.all([
          axios.get("/api/admin/stats/summary"),
          axios.get("/api/admin/order/recent"),
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data);
      } catch (error) {
        toast.error("Gagal memuat data dashboard.");
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="flex-1 min-h-screen bg-gray-100/50">
      <div className="w-full md:p-10 p-4">
        <h2 className="pb-6 text-2xl font-semibold text-gray-800">Dashboard</h2>

        {/* Grid Kartu Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Pendapatan"
            value={new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              minimumFractionDigits: 0,
            }).format(stats?.totalRevenue || 0)}
            icon={DollarSign}
            color="bg-green-500"
          />
          <StatCard
            title="Pesanan Baru (Hari Ini)"
            value={stats?.newOrdersToday || 0}
            icon={ShoppingCart}
            color="bg-blue-500"
          />
          <StatCard
            title="Total Pengguna"
            value={stats?.totalUsers || 0}
            icon={Users}
            color="bg-orange-500"
          />
          <StatCard
            title="Konsultasi Menunggu"
            value={stats?.pendingConsultations || 0}
            icon={MessageSquareWarning}
            color="bg-yellow-500"
          />
        </div>

        {/* Daftar Pesanan Terbaru */}
        <div className="mt-10 bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Pesanan Terbaru
            </h3>
            <Link
              href="/admin/orders"
              className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              Lihat Semua <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="text-sm text-left text-gray-500">
                <tr>
                  <th className="py-2 font-medium">Pelanggan</th>
                  <th className="py-2 font-medium hidden md:table-cell">
                    Tanggal
                  </th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-700">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order.id_pesanan} className="border-t">
                      <td className="py-3 flex items-center gap-3">
                        <img
                          src={order.user.imageUrl || "/default-avatar.png"}
                          alt="avatar"
                          className="w-9 h-9 rounded-full object-cover"
                        />
                        <span className="font-medium">
                          {order.user.nama_pelanggan}
                        </span>
                      </td>
                      <td className="py-3 hidden md:table-cell">
                        {new Date(order.tanggal).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                            order.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 font-medium text-right">
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(order.total_harga || 0)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-gray-500">
                      Belum ada pesanan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
