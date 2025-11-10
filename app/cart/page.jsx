"use client";
import React, { useState, useEffect } from "react";
import { assets } from "@/assets/assets";
import OrderSummary from "@/components/OrderSummary";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Function to fetch cart data from the API
  const fetchCartItems = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/cart");
      if (!response.ok) {
        throw new Error("Failed to fetch cart items");
      }
      const data = await response.json();
      setCartItems(data);
    } catch (error) {
      console.error(error);
      toast.error("Could not load your cart.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when component mounts
  useEffect(() => {
    fetchCartItems();
  }, []);

  const handleOrderPlaced = () => {
    setCartItems([]);
    router.push("/pesanan");
  };

  // Function to update item quantity (add, decrease, or set)
  const handleUpdateQuantity = async (productId, newQuantity) => {
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: newQuantity }),
      });

      if (!response.ok) throw new Error("Failed to update cart");

      // Refresh cart from server to get the latest state
      await fetchCartItems();
      toast.success("Cart updated!");
    } catch (error) {
      console.error(error);
      toast.error("Update failed.");
    }
  };

  // Function to completely remove an item
  const handleRemoveItem = async (pesananId) => {
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pesananId }),
      });

      if (!response.ok) throw new Error("Failed to remove item");

      // Optimistic UI update: remove item from local state immediately
      setCartItems((prevItems) =>
        prevItems.filter((item) => item.id_pesanan !== pesananId)
      );
      toast.success("Item removed.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to remove item.");
    }
  };

  // Calculate total items
  const getCartCount = () => {
    return cartItems.reduce((total, item) => total + item.kuantitas, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center w-full">
        Loading your cart...
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="flex flex-col md:flex-row gap-10 px-6 md:px-16 lg:px-32 pt-14 mb-20">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8 border-b border-gray-500/30 pb-6">
            <p className="text-2xl md:text-3xl text-gray-500">
              Your <span className="font-medium text-black">Cart</span>
            </p>
            <p className="text-lg md:text-xl text-gray-500/80">
              {getCartCount()} Items
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead className="text-left">
                <tr>
                  <th className="text-nowrap pb-6 md:px-4 px-1 text-gray-600 font-medium">
                    Product Details
                  </th>
                  <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                    Price
                  </th>
                  <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                    Quantity
                  </th>
                  <th className="pb-6 md:px-4 px-1 text-gray-600 font-medium">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => {
                  const product = item.produk; // Product data is now included in the item
                  if (!product) return null; // Or handle custom products

                  const price = product.hargaDiskon ?? product.harga;

                  return (
                    <tr key={item.id_pesanan}>
                      <td className="flex items-center gap-4 py-4 md:px-4 px-1">
                        <div>
                          <div className="rounded-lg overflow-hidden bg-gray-500/10 p-2">
                            <Image
                              src={product.imageUrl || "/placeholder.png"}
                              alt={product.nama_produk}
                              className="w-16 h-auto object-cover mix-blend-multiply"
                              width={100}
                              height={100}
                            />
                          </div>
                        </div>
                        <div className="text-sm">
                          <p className="text-gray-800">{product.nama_produk}</p>
                          <button
                            className="text-xs text-red-500 hover:text-red-700 mt-1"
                            onClick={() => handleRemoveItem(item.id_pesanan)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                      <td className="py-4 md:px-4 px-1 text-gray-600">
                        Rp{price.toFixed(2)}
                      </td>
                      <td className="py-4 md:px-4 px-1">
                        <div className="flex items-center md:gap-2 gap-1">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                product.id_produk,
                                item.kuantitas - 1
                              )
                            }
                          >
                            <Image
                              src={assets.decrease_arrow}
                              alt="decrease"
                              className="w-4 h-4 cursor-pointer"
                            />
                          </button>
                          <span className="w-8 border text-center">
                            {item.kuantitas}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                product.id_produk,
                                item.kuantitas + 1
                              )
                            }
                          >
                            <Image
                              src={assets.increase_arrow}
                              alt="increase"
                              className="w-4 h-4 cursor-pointer"
                            />
                          </button>
                        </div>
                      </td>
                      <td className="py-4 md:px-4 px-1 text-gray-600">
                        Rp{(price * item.kuantitas).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <OrderSummary cartItems={cartItems} onOrderPlaced={handleOrderPlaced} />
      </div>
    </>
  );
};

export default Cart;
