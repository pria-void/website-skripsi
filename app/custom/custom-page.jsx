"use-client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading";

const formatCurrency = (amount) => {
  if (typeof amount !== "number") return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const colorNameToHex = {
  merah: "#FF0000",
  biru: "#0000FF",
  hijau: "#00FF00",
  kuning: "#FFFF00",
  pink: "#FFC0CB",
  coklat: "#A52A2A",
  hitam: "#000000",
  putih: "#FFFFFF",
};

const CustomProductPage = () => {
  const { user, isSignedIn } = useUser();
  const router = useRouter();

  const [bahan, setBahan] = useState([]);
  const [motif, setMotif] = useState([]);
  const [warna, setWarna] = useState([]);
  const [selectedBahan, setSelectedBahan] = useState(null);
  const [selectedMotif, setSelectedMotif] = useState(null);
  const [selectedWarna, setSelectedWarna] = useState(null);
  const [kuantitas, setKuantitas] = useState(1);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [bahanRes, motifRes, warnaRes] = await Promise.all([
          fetch("/api/bahan"),
          fetch("/api/motif"),
          fetch("/api/warna"),
        ]);

        if (!bahanRes.ok || !motifRes.ok || !warnaRes.ok) {
          throw new Error("Gagal memuat data kustomisasi");
        }

        const bahanData = await bahanRes.json();
        const motifData = await motifRes.json();
        const warnaData = await warnaRes.json();

        setBahan(bahanData);
        setMotif(motifData);
        setWarna(warnaData);

        if (bahanData.length > 0) setSelectedBahan(bahanData[0]);
        if (motifData.length > 0) setSelectedMotif(motifData[0]);
        if (warnaData.length > 0) setSelectedWarna(warnaData[0]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalHarga = useMemo(() => {
    const hargaBahan = selectedBahan?.harga || 0;
    const hargaMotif = selectedMotif?.harga || 0;
    return (hargaBahan + hargaMotif) * kuantitas;
  }, [selectedBahan, selectedMotif, kuantitas]);

  const handlePlaceOrder = async () => {
    if (!selectedBahan || !selectedMotif || !selectedWarna) {
      alert("Silakan lengkapi semua pilihan kustomisasi.");
      return;
    }

    setPlacingOrder(true);
    setError("");

    try {
      // Siapkan data untuk produk kustom
      const customProdukData = {
        id_warna: selectedWarna.id_warna,
        id_bahan: selectedBahan.id_bahan,
        id_motif: selectedMotif.id_motif,
        harga: totalHarga / kuantitas,
      };

      // Panggil endpoint tunggal yang transaksional
      const pesananRes = await fetch("/api/pesanan/custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kuantitas,
          id_pelanggan: user.id,
          total_harga: totalHarga,
          customProdukData: customProdukData,
        }),
      });

      if (!pesananRes.ok) {
        const errorData = await pesananRes.json();
        throw new Error(errorData.message || "Gagal membuat pesanan.");
      }

      const newPesanan = await pesananRes.json();

      // Arahkan ke halaman pembayaran dengan ID pesanan yang baru
      router.push(`/pembayaran/${newPesanan.id_pesanan}`);
    } catch (err) {
      setError(err.message);
      alert(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {isSignedIn && user ? (
              <>
                <img
                  src={user.imageUrl}
                  alt={user.fullName || "User"}
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h1 className="text-xl font-bold">{user.fullName}</h1>
                  <p className="text-sm text-gray-500">
                    Customize your product before ordering
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                <div>
                  <h1 className="text-xl font-bold">Guest User</h1>
                  <p className="text-sm text-gray-500">
                    Customize your product before ordering
                  </p>
                </div>
              </>
            )}
          </div>
          <button className="bg-gray-800 text-white px-6 py-2 rounded-lg text-sm font-semibold">
            Start Custome
          </button>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image Preview */}
          <div className="relative w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border">
            {/* Layer 1: Bahan (Material) Image */}
            {selectedBahan?.imageUrl ? (
              <img
                key={`bahan-${selectedBahan.id_bahan}`}
                src={selectedBahan.imageUrl}
                alt={selectedBahan.nama_bahan}
                layout="fill"
                objectFit="cover"
                className="z-0"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <p className="text-gray-400 z-[9]">Pilih Bahan</p>
              </div>
            )}

            {/* Layer 2: Motif (Pattern) Image with blending */}
            {selectedMotif?.imageUrl && (
              <img
                key={`motif-${selectedMotif.id_motif}`}
                src={selectedMotif.imageUrl}
                alt={selectedMotif.nama_motif}
                layout="fill"
                objectFit="cover"
                className="z-[9] mix-blend-darken"
              />
            )}

            {/* Layer 3: Warna (Color) Tint */}
            {selectedWarna && (
              <div
                style={{
                  backgroundColor: selectedWarna.kode_hex || "#FFFFFF",
                }}
                className="absolute inset-0 z-[9] mix-blend-multiply opacity-80"
              ></div>
            )}
          </div>

          {/* Customization Options */}
          <div className="flex flex-col gap-6">
            {/* Motif */}
            <div>
              <h3 className="font-semibold mb-2">Motif Batik</h3>
              <div className="flex flex-wrap gap-2">
                {motif.map((m) => (
                  <button
                    key={m.id_motif}
                    onClick={() => setSelectedMotif(m)}
                    className={`px-4 py-2 text-sm rounded-md border ${
                      selectedMotif?.id_motif === m.id_motif
                        ? "bg-gray-800 text-white border-gray-800"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {m.nama_motif}
                  </button>
                ))}
              </div>
            </div>

            {/* Jenis Kain (Bahan) */}
            <div>
              <h3 className="font-semibold mb-2">Jenis Kain</h3>
              <div className="flex flex-wrap gap-2">
                {bahan.map((b) => (
                  <button
                    key={b.id_bahan}
                    onClick={() => setSelectedBahan(b)}
                    className={`px-4 py-2 text-sm rounded-md border ${
                      selectedBahan?.id_bahan === b.id_bahan
                        ? "bg-gray-800 text-white border-gray-800"
                        : "bg-white text-gray-700 border-gray-300"
                    }`}
                  >
                    {b.nama_bahan}
                  </button>
                ))}
              </div>
            </div>

            {/* Warna */}
            <div>
              <h3 className="font-semibold mb-2">Warna</h3>
              <div className="flex items-center gap-3">
                {warna.map((w) => (
                  <button
                    key={w.id_warna}
                    onClick={() => setSelectedWarna(w)}
                    style={{
                      backgroundColor: w.kode_hex || "#ccc",
                    }}
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedWarna?.id_warna === w.id_warna
                        ? "border-blue-500 ring-2 ring-blue-500"
                        : "border-gray-200"
                    }`}
                  ></button>
                ))}
              </div>
            </div>

            {/* Kuantitas */}
            <div>
              <label htmlFor="kuantitas" className="font-semibold mb-2 block">
                Jumlah
              </label>
              <select
                id="kuantitas"
                value={kuantitas}
                onChange={(e) => setKuantitas(Number(e.target.value))}
                className="px-4 py-2 border rounded-md"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {/* Total Harga & Aksi */}
            <div className="border-t pt-6 mt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-600">Total Harga</span>
                <span className="text-2xl font-bold">
                  {formatCurrency(totalHarga)}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-4">
                Produk costume memerlukan 3-4 hari pengerjaan, harap tunggu.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handlePlaceOrder}
                  disabled={placingOrder || !isSignedIn}
                  className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold disabled:bg-gray-400"
                >
                  {placingOrder
                    ? "Memproses..."
                    : isSignedIn
                    ? "Proceed to Pay"
                    : "Login to Buy"}
                </button>
                <button className="w-full bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomProductPage;
