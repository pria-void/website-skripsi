"use client";
import React, { useState } from "react";
import Image from "next/image";
import axios from "axios";
import { UploadButton } from "@uploadthing/react";
import { assets } from "@/assets/assets";
import { toast } from "react-toastify";

const AddProduct = () => {
  const [imageUrl, setImageUrl] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Batik Tulis");
  const [price, setPrice] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [brand, setBrand] = useState("");
  const [stock, setStock] = useState(1);
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageUrl) {
      alert("Mohon unggah foto produk terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      const productData = {
        nama_produk: name,
        deskripsi: description,
        kategori: category,
        harga: parseInt(price),
        hargaDiskon: parseInt(offerPrice),
        imageUrl: imageUrl,
        stok: parseInt(stock),
        rating: parseInt(rating),
        brand: brand,
      };

      const productResponse = await axios.post("/api/produk", productData);

      if (productResponse.status === 201) {
        toast.success("Produk berhasil ditambahkan!");
        // Kosongkan form
        setImageUrl("");
        setName("");
        setDescription("");
        setCategory("Batik Tulis");
        setPrice("");
        setOfferPrice("");
        setBrand("");
        setStock(1);
        setRating(5);

        window.location.href = "/admin/product-list";
      } else {
        throw new Error("Gagal menambahkan produk.");
      }
    } catch (error) {
      console.error("Error saat menambahkan produk:", error);
      alert("Terjadi kesalahan. Mohon coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen flex flex-col justify-between">
      <form onSubmit={handleSubmit} className="md:p-10 p-4 space-y-5 max-w-2xl">
        {/* Bagian Upload Gambar */}
        <div>
          <p className="text-base font-medium">Foto Produk Batik</p>
          <div className="flex flex-col items-start gap-3 mt-2">
            <Image
              className="max-w-32 object-cover h-32 w-32 border rounded"
              src={imageUrl ? imageUrl : assets.upload_area}
              alt="upload preview"
              width={128}
              height={128}
            />
            <UploadButton
              endpoint="imageUploader"
              onClientUploadComplete={(res) => {
                if (res) {
                  setImageUrl(res[0].url);
                }
              }}
              onUploadError={(error) => {
                alert(`ERROR! ${error.message}`);
              }}
            />
          </div>
        </div>

        {/* Input Nama & Deskripsi */}
        <div className="flex flex-col gap-1 max-w-md">
          <label className="text-base font-medium" htmlFor="product-name">
            Nama Produk Batik
          </label>
          <input
            id="product-name"
            type="text"
            placeholder="Contoh: Batik Mega Mendung"
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
            onChange={(e) => setName(e.target.value)}
            value={name}
            required
          />
        </div>
        <div className="flex flex-col gap-1 max-w-md">
          <label
            className="text-base font-medium"
            htmlFor="product-description"
          >
            Deskripsi Motif & Bahan
          </label>
          <textarea
            id="product-description"
            rows={4}
            className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40 resize-none"
            placeholder="Contoh: Motif khas Cirebon..."
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            required
          ></textarea>
        </div>

        {/* Grup Input Detail Produk */}
        <div className="flex items-start gap-5 flex-wrap">
          {/* Kategori */}
          <div className="flex flex-col gap-1 w-48">
            <label className="text-base font-medium" htmlFor="category">
              Kategori Batik
            </label>
            <select
              id="category"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setCategory(e.target.value)}
              value={category}
            >
              <option value="Batik Tulis">Batik Tulis</option>
              <option value="Batik Cap">Batik Cap</option>
              <option value="Batik Print">Batik Print</option>
              <option value="Batik Kombinasi">Batik Kombinasi</option>
              <option value="Kain Batik">Kain Batik</option>
              <option value="Batik Fashion">Batik Fashion</option>
            </select>
          </div>

          {/* Brand */}
          <div className="flex flex-col gap-1 w-48">
            <label className="text-base font-medium" htmlFor="brand">
              Brand
            </label>
            <input
              id="brand"
              type="text"
              placeholder="Nama brand"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setBrand(e.target.value)}
              value={brand}
              required
            />
          </div>

          {/* Stok */}
          <div className="flex flex-col gap-1 w-24">
            <label className="text-base font-medium" htmlFor="stock">
              Stok
            </label>
            <input
              id="stock"
              type="number"
              min="0"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setStock(e.target.value)}
              value={stock}
              required
            />
          </div>

          {/* Rating */}
          <div className="flex flex-col gap-1 w-52">
            <label className="text-base font-medium" htmlFor="rating">
              Rating
            </label>
            <select
              id="rating"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setRating(e.target.value)}
              value={rating}
            >
              <option value="5">5 ★★★★★</option>
              <option value="4">4 ★★★★</option>
              <option value="3">3 ★★★</option>
              <option value="2">2 ★★</option>
              <option value="1">1 ★</option>
            </select>
          </div>
        </div>

        {/* Grup Input Harga */}
        <div className="flex items-center gap-5 flex-wrap">
          <div className="flex flex-col gap-1 w-48">
            <label className="text-base font-medium" htmlFor="product-price">
              Harga Asli (Rp)
            </label>
            <input
              id="product-price"
              type="number"
              placeholder="Contoh: 500000"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setPrice(e.target.value)}
              value={price}
              required
            />
          </div>
          <div className="flex flex-col gap-1 w-48">
            <label className="text-base font-medium" htmlFor="offer-price">
              Harga Promo (Rp)
            </label>
            <input
              id="offer-price"
              type="number"
              placeholder="Isi 0 jika tidak ada promo"
              className="outline-none md:py-2.5 py-2 px-3 rounded border border-gray-500/40"
              onChange={(e) => setOfferPrice(e.target.value)}
              value={offerPrice}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-8 py-2.5 bg-black text-white font-medium rounded disabled:bg-gray-500"
          disabled={loading}
        >
          {loading ? "Menambahkan..." : "Tambah Produk"}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
