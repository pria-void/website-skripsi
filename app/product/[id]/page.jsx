"use client";

import { useEffect, useState } from "react";
import { assets } from "@/assets/assets";
import ProductCard from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import toast from "react-hot-toast";

const Product = () => {
  const { id } = useParams();
  const router = useRouter();

  const [productData, setProductData] = useState(null);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchProductData = async () => {
        try {
          setIsLoading(true);
          const response = await fetch(`/api/produk/${id}`);
          if (!response.ok) {
            toast.error("Product not found.");
            router.push("/404");
            return;
          }
          const data = await response.json();
          setProductData(data);
        } catch (error) {
          console.error("Failed to fetch product:", error);
          toast.error("Could not load product details.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchProductData();
    }
  }, [id, router]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await fetch("/api/produk?limit=5");
        if (!response.ok) throw new Error("Failed to fetch featured products");
        const data = await response.json();
        setFeaturedProducts(data.slice(0, 5));
      } catch (error) {
        console.error(error);
      }
    };
    fetchFeatured();
  }, []);

  const handleAddToCart = async () => {
    if (!productData) return;
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: productData.id_produk, quantity: 1 }),
      });

      if (response.status === 401) {
        toast.error("Please log in to add items to your cart.");

        return false;
      }
      if (!response.ok) throw new Error("Failed to add to cart");

      toast.success(`${productData.nama_produk} added to cart!`);
      return true;
    } catch (error) {
      console.error(error);
      toast.error("Could not add item to cart.");
      return false;
    }
  };

  const handleBuyNow = async () => {
    const success = await handleAddToCart();
    if (success) {
      router.push("/cart");
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return productData ? (
    <>
      <Navbar />
      <div className="px-6 md:px-16 lg:px-32 pt-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="px-5 lg:px-16 xl:px-20">
            {/* UI Updated: Since the schema has one imageUrl, the thumbnail gallery is removed. */}
            <div className="rounded-lg overflow-hidden bg-gray-500/10 mb-4">
              <Image
                src={productData.imageUrl || "/placeholder.png"}
                alt={productData.nama_produk}
                className="w-full h-auto object-cover mix-blend-multiply"
                width={1280}
                height={720}
              />
            </div>
          </div>

          <div className="flex flex-col">
            <h1 className="text-3xl font-medium text-gray-800/90 mb-4">
              {productData.nama_produk}
            </h1>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {/* Dynamic stars based on product rating */}
                {Array.from({ length: 5 }).map((_, index) => (
                  <Image
                    key={index}
                    className="h-4 w-4"
                    src={
                      index < Math.round(productData.rating || 0)
                        ? assets.star_icon
                        : assets.star_dull_icon
                    }
                    alt="star"
                  />
                ))}
              </div>
              <p>({productData.rating || "New"})</p>
            </div>
            <p className="text-gray-600 mt-3">{productData.deskripsi}</p>
            <p className="text-3xl font-medium mt-6">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
              }).format(productData.hargaDiskon ?? productData.harga)}
              {/* Show original price only if there is a discount */}
              {productData.hargaDiskon && (
                <span className="text-base font-normal text-gray-800/60 line-through ml-2">
                  {new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                    minimumFractionDigits: 0,
                  }).format(productData.harga)}
                </span>
              )}
            </p>

            <hr className="bg-gray-600 my-6" />
            <div className="overflow-x-auto">
              <table className="table-auto border-collapse w-full max-w-72">
                <tbody>
                  <tr>
                    <td className="text-gray-600 font-medium pr-4">Brand</td>
                    <td className="text-gray-800/50">
                      {productData.brand || "Generic"}
                    </td>
                  </tr>
                  <tr>
                    <td className="text-gray-600 font-medium pr-4">Category</td>
                    <td className="text-gray-800/50">{productData.kategori}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center mt-10 gap-4">
              <button
                onClick={handleAddToCart}
                className="w-full py-3.5 bg-gray-100 text-gray-800/80 hover:bg-gray-200 transition"
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                className="w-full py-3.5 bg-black text-white hover:bg-black/80 transition"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>

        {/* Featured Products Section */}
        <div className="flex flex-col items-center">
          <div className="flex flex-col items-center mb-4 mt-16">
            <p className="text-3xl font-medium">Featured Products</p>
            <div className="w-28 h-0.5 bg-black mt-2"></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6 pb-14 w-full">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id_produk} product={product} />
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  ) : null;
};

export default Product;
