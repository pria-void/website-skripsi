"use client";

import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const ProductCard = ({ product }) => {
  const router = useRouter();

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id_produk, quantity: 1 }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Please log in to add items to your cart.");

          return;
        }
        throw new Error("Failed to add to cart");
      }
      toast.success(`${product.nama_produk} added to cart!`);
    } catch (error) {
      console.error(error);
      toast.error("Could not add item to cart.");
    }
  };

  const displayPrice = product.hargaDiskon ?? product.harga;

  return (
    <div
      onClick={() => {
        router.push("/product/" + product.id_produk);
        scrollTo(0, 0);
      }}
      className="flex flex-col items-start gap-0.5 max-w-[200px] w-full cursor-pointer group"
    >
      <div className="relative bg-gray-500/10 rounded-lg w-full h-52 flex items-center justify-center overflow-hidden">
        <Image
          src={product.imageUrl || "/placeholder.png"}
          alt={product.nama_produk}
          className="group-hover:scale-105 transition object-contain w-full h-full"
          width={200}
          height={200}
        />
        {/* This can be wired up to a wishlist feature later */}
        <button className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md">
          <Image className="h-3 w-3" src={assets.heart_icon} alt="heart_icon" />
        </button>
      </div>

      <p className="md:text-base font-medium pt-2 w-full truncate">
        {product.nama_produk}
      </p>
      <p className="w-full text-xs text-gray-500/70 max-sm:hidden truncate">
        {product.deskripsi}
      </p>

      <div className="flex items-center gap-2">
        {/* Use the rating from the database */}
        <p className="text-xs">{product.rating || "New"}</p>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Image
              key={index}
              className="h-3 w-3"
              src={
                index < Math.round(product.rating || 0)
                  ? assets.star_icon
                  : assets.star_dull_icon
              }
              alt="star_icon"
            />
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between w-full mt-1">
        {/* Use hargaDiskon or harga, and format it */}
        <p className="text-base font-medium">
          Rp{displayPrice.toLocaleString("id-ID")}
        </p>
        {/* Update button to add to cart */}
        <button
          onClick={handleAddToCart}
          className="max-sm:hidden px-4 py-1.5 text-gray-500 border border-gray-500/20 rounded-full text-xs hover:bg-black hover:text-slate-50 transition"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
