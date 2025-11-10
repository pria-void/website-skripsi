"use client";
import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Loading from "@/components/Loading";
import Footer from "@/components/admin/Footer";

const formatCurrency = (amount) => {
  if (typeof amount !== "number") {
    return "N/A";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const CrudModal = ({ isOpen, onClose, title, children, onSave, saving }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-bold mb-4">{title}</h3>
        <div className="space-y-4">{children}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            Batal
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300"
            disabled={saving}
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Komponen utama Halaman Admin
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("bahan");
  const [data, setData] = useState({
    produk: [],
    bahan: [],
    motif: [],
    warna: [],
  });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // 'add' or 'edit'
  const [currentItem, setCurrentItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const API_ENDPOINTS = {
    produk: "/api/produk",
    bahan: "/api/bahan",
    motif: "/api/motif",
    warna: "/api/warna",
  };

  // Fungsi untuk mengambil semua data dari API
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [produkRes, bahanRes, motifRes, warnaRes] = await Promise.all([
        fetch(API_ENDPOINTS.produk),
        fetch(API_ENDPOINTS.bahan),
        fetch(API_ENDPOINTS.motif),
        fetch(API_ENDPOINTS.warna),
      ]);
      const produk = await produkRes.json();
      const bahan = await bahanRes.json();
      const motif = await motifRes.json();
      const warna = await warnaRes.json();
      setData({ produk, bahan, motif, warna });
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  }, [
    API_ENDPOINTS.produk,
    API_ENDPOINTS.bahan,
    API_ENDPOINTS.motif,
    API_ENDPOINTS.warna,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = (mode, item = null) => {
    setModalMode(mode);
    setCurrentItem(item || {});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentItem(null);
  };

  const handleSave = async () => {
    setSaving(true);
    const id_field = `id_${activeTab === "produk" ? "produk" : activeTab}`;
    const endpoint =
      modalMode === "add"
        ? API_ENDPOINTS[activeTab]
        : `${API_ENDPOINTS[activeTab]}/${currentItem[id_field]}`;

    try {
      const response = await fetch(endpoint, {
        method: modalMode === "add" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentItem),
      });

      if (!response.ok) {
        throw new Error("Gagal menyimpan data");
      }

      await fetchData(); // Refresh data
      handleCloseModal();
    } catch (error) {
      console.error("Error saving data:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus item ini?")) {
      try {
        const response = await fetch(`${API_ENDPOINTS[activeTab]}/${id}`, {
          method: "DELETE",
        });
        if (!response.ok) {
          throw new Error("Gagal menghapus data");
        }
        await fetchData(); // Refresh data
      } catch (error) {
        console.error("Error deleting data:", error);
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const isNumericField = name === "harga" || name === "stok";
    setCurrentItem((prev) => ({
      ...prev,
      [name]: isNumericField ? parseInt(value) || 0 : value,
    }));
  };

  const renderTable = () => {
    const tableData = data[activeTab] || [];
    const headers = {
      produk: ["Gambar", "Nama Produk", "Deskripsi", "Stok", "Harga"],
      bahan: ["Gambar", "Nama Bahan", "Harga"],
      motif: ["Gambar", "Nama Motif", "Harga"],
      warna: ["Nama Warna", "Kode Hex"],
    };
    const fields = {
      produk: ["imageUrl", "nama_produk", "deskripsi", "stok", "harga"],
      bahan: ["imageUrl", "nama_bahan", "harga"],
      motif: ["imageUrl", "nama_motif", "harga"],
      warna: ["nama_warna", "kode_hex"],
    };
    const id_field = `id_${activeTab === "produk" ? "produk" : activeTab}`;

    return (
      <div className="flex flex-col items-center w-full overflow-x-auto rounded-md bg-white border border-gray-500/20">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {headers[activeTab].map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
              <th scope="col" className="relative px-6 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tableData.map((item) => (
              <tr key={item[id_field]}>
                {fields[activeTab].map((field) => (
                  <td
                    key={field}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-700"
                  >
                    {field === "imageUrl" ? (
                      <img
                        src={
                          item[field] ||
                          "https://placehold.co/50x50/EEE/31343C?text=N/A"
                        }
                        alt={item.nama_produk || "Gambar Produk"}
                        width={50}
                        height={50}
                        className="rounded-md object-cover"
                      />
                    ) : field === "harga" ? (
                      formatCurrency(item[field])
                    ) : (
                      item[field]
                    )}
                  </td>
                ))}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleOpenModal("edit", item)}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item[id_field])}
                    className="text-red-600 hover:text-red-900"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderModalContent = () => {
    if (!currentItem) return null;

    switch (activeTab) {
      case "bahan":
        return (
          <>
            <input
              type="text"
              name="nama_bahan"
              value={currentItem.nama_bahan || ""}
              onChange={handleInputChange}
              placeholder="Nama Bahan"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              name="imageUrl"
              value={currentItem.imageUrl || ""}
              onChange={handleInputChange}
              placeholder="URL Gambar"
              className="w-full p-2 border rounded"
            />
            <input
              type="number"
              name="harga"
              value={currentItem.harga || ""}
              onChange={handleInputChange}
              placeholder="Harga"
              className="w-full p-2 border rounded"
            />
          </>
        );
      case "motif":
        return (
          <>
            <input
              type="text"
              name="nama_motif"
              value={currentItem.nama_motif || ""}
              onChange={handleInputChange}
              placeholder="Nama Motif"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              name="imageUrl"
              value={currentItem.imageUrl || ""}
              onChange={handleInputChange}
              placeholder="URL Gambar"
              className="w-full p-2 border rounded"
            />
            <input
              type="number"
              name="harga"
              value={currentItem.harga || ""}
              onChange={handleInputChange}
              placeholder="Harga"
              className="w-full p-2 border rounded"
            />
          </>
        );
      case "warna":
        return (
          <>
            <input
              type="text"
              name="nama_warna"
              value={currentItem.nama_warna || ""}
              onChange={handleInputChange}
              placeholder="Nama Warna"
              className="w-full p-2 border rounded"
            />
            <input
              type="text"
              name="kode_hex"
              value={currentItem.kode_hex || ""}
              onChange={handleInputChange}
              placeholder="Kode Hex"
              className="w-full p-2 border rounded"
            />
          </>
        );
      default:
        return null;
    }
  };

  const TabButton = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-medium rounded-md ${
        activeTab === tabName
          ? "bg-blue-600 text-white"
          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex-1 min-h-screen flex flex-col justify-between bg-gray-50">
      {loading ? (
        <Loading />
      ) : (
        <div className="w-full md:p-10 p-4">
          <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
          <div className="flex space-x-2 mb-6">
            <TabButton tabName="bahan" label="Bahan" />
            <TabButton tabName="motif" label="Motif" />
            <TabButton tabName="warna" label="Warna" />
          </div>

          <div className="mb-4 flex justify-between items-center">
            <h2 className="text-lg font-medium capitalize">
              Manajemen {activeTab}
            </h2>
            <button
              onClick={() => handleOpenModal("add")}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Tambah Baru
            </button>
          </div>

          {renderTable()}
        </div>
      )}
      <Footer />
      <CrudModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={`${modalMode === "add" ? "Tambah" : "Edit"} ${activeTab}`}
        onSave={handleSave}
        saving={saving}
      >
        {renderModalContent()}
      </CrudModal>
    </div>
  );
};

export default AdminDashboard;
