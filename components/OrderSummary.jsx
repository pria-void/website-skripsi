import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const OrderSummary = ({ cartItems, onOrderPlaced }) => {
  const router = useRouter();

  const [shippingAddress, setShippingAddress] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const { subtotal, totalItems } = useMemo(() => {
    const sub = cartItems.reduce(
      (acc, item) => acc + (item.total_harga || 0),
      0
    );
    const count = cartItems.reduce((acc, item) => acc + item.kuantitas, 0);
    return { subtotal: sub, totalItems: count };
  }, [cartItems]);

  const tax = subtotal * 0;
  const total = subtotal + tax;

  const handlePlaceOrder = async () => {
    if (!shippingAddress.trim()) {
      toast.error("Please enter a shipping address.");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsPlacingOrder(true);
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingAddress }),
      });
      if (!response.ok) throw new Error("Failed to place order");

      toast.success("Order placed successfully!");
      onOrderPlaced();
      router.push("/pesanan");
    } catch (error) {
      console.error(error);
      toast.error("There was a problem placing your order.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  return (
    <div className="w-full md:w-96 bg-gray-500/5 p-5">
      <h2 className="text-xl md:text-2xl font-medium text-gray-700">
        Order Summary
      </h2>
      <hr className="border-gray-500/30 my-5" />
      <div className="space-y-6">
        <div>
          <label className="text-base font-medium uppercase text-gray-600 block mb-2">
            Shipping Address
          </label>
          {/* 4. Replaced the address display with a textarea */}
          <textarea
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="Enter your full address, including city and postal code."
            rows="4"
            className="w-full text-sm border p-2.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-black/50"
          ></textarea>
        </div>

        {/* ... Other sections like Promo Code and price breakdown ... */}

        <hr className="border-gray-500/30 my-5" />

        <div className="space-y-4">
          <div className="flex justify-between text-base font-medium">
            <p className="uppercase text-gray-600">Items ({totalItems})</p>
            <p className="text-gray-800">{formatRupiah(subtotal)}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-600">Shipping Fee</p>
            <p className="font-medium text-green-600">Free</p>
          </div>
          <div className="flex justify-between text-lg md:text-xl font-medium border-t pt-3">
            <p>Total</p>
            <p>{formatRupiah(total)}</p>
          </div>
        </div>
      </div>

      <button
        onClick={handlePlaceOrder}
        disabled={isPlacingOrder}
        className="w-full bg-black text-white py-3 mt-5 hover:bg-gray-700 disabled:bg-gray-400"
      >
        {isPlacingOrder ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
};

export default OrderSummary;
