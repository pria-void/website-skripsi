"use client";

import { useState, useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import toast from "react-hot-toast";

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const response = await fetch("/api/produk");
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        toast.error("Could not load products.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllProducts();
  }, []);

  return (
    <>
      <Navbar />
      <div className="flex flex-col items-start px-6 md:px-16 lg:px-32 min-h-screen">
        <div className="flex flex-col items-start pt-12">
          {" "}
          {/* Changed to items-start for alignment */}
          <p className="text-2xl font-medium">All Products</p>
          <div className="w-16 h-0.5 bg-black rounded-full"></div>
        </div>

        {/* 3. Add a loading indicator for better UX */}
        {isLoading ? (
          <div className="w-full text-center py-20">
            <p>Loading products...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 flex-col items-center gap-6 mt-12 pb-14 w-full">
            {/* 4. Use the unique product ID for the key */}
            {products.map((product) => (
              <ProductCard key={product.id_produk} product={product} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default AllProducts;
