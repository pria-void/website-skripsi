import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";

const Banner = () => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between md:pl-20 py-14 md:py-0 bg-[#E6E9F2] my-16 rounded-xl overflow-hidden">
      <Image
        className="max-w-56"
        src={assets.produk13}
        alt="produk13"
      />
      <div className="flex flex-col items-center justify-center text-center space-y-2 px-4 md:px-0">
        <h2 className="text-2xl md:text-3xl font-semibold max-w-[290px]">
          Temukan Motif Batik Impianmu
        </h2>
        <p className="max-w-[343px] font-medium text-gray-800/60">
          Temukan Motif Batik Impianmu Dari motif tradisional hingga desain modern — semua tersedia untuk melengkapi gayamu
        </p>
        <button className="group flex items-center justify-center gap-1 px-12 py-2.5 bg-black rounded text-white">
          Beli Sekarang
          <Image className="group-hover:translate-x-1 transition" src={assets.arrow_icon_white} alt="arrow_icon_white" />
        </button>
      </div>
      <Image
        className="hidden md:block max-w-80"
        src={assets.produk_md}
        alt="produk_md"
      />
      <Image
        className="md:hidden"
        src={assets.produk_sm}
        alt="produk_sm"
      />
    </div>
  );
};

export default Banner;