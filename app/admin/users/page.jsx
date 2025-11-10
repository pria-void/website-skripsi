"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "@/components/Loading";
import { ExternalLink } from "lucide-react";

const UserListPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/admin/users");
        setUsers(response.data);
      } catch (error) {
        toast.error("Gagal memuat data pengguna.");
        console.error("Fetch users error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="flex-1 min-h-screen flex flex-col justify-between">
      {loading ? (
        <Loading />
      ) : (
        <div className="w-full md:p-10 p-4">
          <h2 className="pb-4 text-lg font-medium">Manajemen Pengguna</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-500/20 rounded-md">
              <thead className="text-gray-900 text-sm text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Pengguna</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">
                    Email
                  </th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-500">
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-gray-500/20">
                    <td className="px-4 py-3 flex items-center space-x-3">
                      <img
                        src={user.imageUrl || "/default-avatar.png"}
                        alt={user.nama_pelanggan}
                        className="w-10 h-10 object-cover rounded-full"
                      />
                      <span className="font-medium text-gray-800">
                        {user.nama_pelanggan}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {user.email_pelanggan}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`https://dashboard.clerk.com/apps/${process.env.NEXT_PUBLIC_CLERK_APP_ID}/instances/${process.env.NEXT_PUBLIC_CLERK_INSTANCE_ID}/users/${user.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-blue-600 hover:underline"
                        title="Kelola di Clerk"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Kelola
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserListPage;
