"use client";
import React, { useEffect, useState } from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import Footer from "@/components/admin/Footer";
import Loading from "@/components/Loading";
import axios from "axios";
import { toast } from "react-toastify";
import { BiEdit, BiTrash } from "react-icons/bi";

const EditProductDialog = ({ product, onClose, onSave }) => {
  const [data, setData] = useState(product);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({
      ...prevData,
      [name]:
        name === "harga" ||
        name === "hargaDiskon" ||
        name === "stok" ||
        name === "rating"
          ? parseInt(value)
          : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSave(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Edit Produk</h2>
        <form
          onSubmit={handleSave}
          className="space-y-4 max-h-[70vh] overflow-y-auto pr-2"
        >
          <div>
            <label
              htmlFor="nama_produk"
              className="block text-sm font-medium text-gray-700"
            >
              Nama Produk
            </label>
            <input
              type="text"
              name="nama_produk"
              value={data.nama_produk}
              onChange={handleChange}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            />
          </div>
          <div>
            <label
              htmlFor="deskripsi"
              className="block text-sm font-medium text-gray-700"
            >
              Deskripsi
            </label>
            <textarea
              name="deskripsi"
              value={data.deskripsi}
              onChange={handleChange}
              rows="3"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            ></textarea>
          </div>
          <div>
            <label
              htmlFor="kategori"
              className="block text-sm font-medium text-gray-700"
            >
              Kategori
            </label>
            <input
              type="text"
              name="kategori"
              value={data.kategori}
              onChange={handleChange}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            />
          </div>
          <div>
            <label
              htmlFor="harga"
              className="block text-sm font-medium text-gray-700"
            >
              Harga Asli
            </label>
            <input
              type="number"
              name="harga"
              value={data.harga}
              onChange={handleChange}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            />
          </div>
          <div>
            <label
              htmlFor="stok"
              className="block text-sm font-medium text-gray-700"
            >
              Stok
            </label>
            <input
              type="number"
              name="stok"
              value={data.stok}
              onChange={handleChange}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            />
          </div>
          <div>
            <label
              htmlFor="hargaDiskon"
              className="block text-sm font-medium text-gray-700"
            >
              Harga Promo
            </label>
            <input
              type="number"
              name="hargaDiskon"
              value={data.hargaDiskon}
              onChange={handleChange}
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 w-full"
            />
          </div>
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // State untuk dialog edit
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/produk");
      if (response.data) {
        setProducts(response.data);
      }
    } catch (error) {
      toast.error("Gagal memuat data produk");
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
      try {
        await axios.delete(`/api/produk/${productId}`);
        toast.success("Produk berhasil dihapus!");
        // Update state untuk menghapus produk dari UI
        setProducts(products.filter((p) => p.id_produk !== productId));
      } catch (error) {
        toast.error("Gagal menghapus produk.");
        console.error("Delete error:", error);
      }
    }
  };

  const handleUpdate = async (updatedProduct) => {
    try {
      await axios.put(
        `/api/produk/${updatedProduct.id_produk}`,
        updatedProduct
      );
      toast.success("Produk berhasil diperbarui!");
      // Update state untuk menampilkan data baru di UI
      setProducts(
        products.map((p) =>
          p.id_produk === updatedProduct.id_produk ? updatedProduct : p
        )
      );
      setIsDialogOpen(false); // Tutup dialog
      setEditingProduct(null);
    } catch (error) {
      toast.error("Gagal memperbarui produk.");
      console.error("Update error:", error);
    }
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="flex-1 min-h-screen flex flex-col justify-between">
      {loading ? (
        <Loading />
      ) : (
        <div className="w-full md:p-10 p-4">
          <h2 className="pb-4 text-lg font-medium">Semua Produk</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-500/20 rounded-md">
              <thead className="text-gray-900 text-sm text-left">
                <tr>
                  <th className="w-2/5 px-4 py-3 font-medium">Produk</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">
                    Kategori
                  </th>
                  <th className="px-4 py-3 font-medium">Harga</th>
                  <th className="px-4 py-3 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-500">
                {products.map((product) => (
                  <tr key={product.id} className="border-t border-gray-500/20">
                    <td className="px-4 py-3 flex items-center space-x-3">
                      <img
                        src={product.imageUrl}
                        alt={product.nama_produk}
                        className="w-16 h-16 object-cover rounded"
                        width={64}
                        height={64}
                      />
                      <span className="truncate font-medium text-gray-800">
                        {product.nama_produk}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {product.kategori}
                    </td>
                    <td className="px-4 py-3">
                      Rp{product.harga.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditDialog(product)}
                          title="Edit"
                        >
                          <BiEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id_produk)}
                          title="Hapus"
                        >
                          <BiTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Render Dialog Edit jika isDialogOpen true */}
      {isDialogOpen && editingProduct && (
        <EditProductDialog
          product={editingProduct}
          onClose={() => setIsDialogOpen(false)}
          onSave={handleUpdate}
        />
      )}

      <Footer />
    </div>
  );
};

export default ProductList;
