'use client';
import React from 'react';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import { assets } from '@/assets/assets';

const AboutUs = () => {
   <Navbar />
      
  return (
    <div className="px-6 md:px-16 lg:px-32 py-12 text-gray-700 space-y-16">
      
      {/* Judul */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-bold text-orange-700">Tentang Wanabatik</h1>
        <p className="text-base md:text-lg text-gray-600">
          Mengenal lebih dekat dengan visi, misi, dan komitmen kami dalam melestarikan budaya batik Indonesia.
        </p>
      </div>

      {/* Gambar dan Deskripsi */}
      <div className="flex flex-col md:flex-row gap-10 items-center">
        <div className="flex-1">
          <Image
            src={assets.girl_batik1}
            alt="tentang kami"
            className="rounded-xl w-full object-cover shadow-lg"
          />
        </div>
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-semibold text-orange-600">Siapa Kami?</h2>
          <p>
            Wanabatik adalah platform yang didedikasikan untuk memperkenalkan keindahan dan kekayaan warisan batik tradisional dari pelosok Nusantara. Kami bekerja langsung dengan para pengrajin lokal untuk menghadirkan produk berkualitas tinggi dengan sentuhan nilai budaya yang kental.
          </p>
          <p>
            Kami percaya bahwa setiap motif batik memiliki cerita, dan setiap karya adalah hasil tangan terampil para pengrajin. Komitmen kami tidak hanya untuk menjual produk, tetapi juga menjaga kelestarian budaya dan mendukung perekonomian lokal.
          </p>
        </div>
      </div>

      {/* Misi dan Visi */}
      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-orange-600">Visi</h2>
          <p>
            Menjadi pelopor dalam pelestarian dan pengembangan industri batik lokal yang berkelanjutan serta dikenal secara global.
          </p>
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-orange-600">Misi</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Memberdayakan pengrajin batik lokal melalui pelatihan dan pemasaran digital.</li>
            <li>Menyediakan produk batik berkualitas tinggi dengan desain otentik.</li>
            <li>Menumbuhkan kecintaan masyarakat terhadap budaya lokal melalui edukasi.</li>
          </ul>
        </div>
      </div>

      {/* Nilai */}
      <div className="space-y-4 text-center">
        <h2 className="text-2xl font-semibold text-orange-600">Nilai-Nilai Kami</h2>
        <p className="max-w-3xl mx-auto">
          Kami menjunjung tinggi kejujuran, keberlanjutan, dan cinta terhadap budaya. Setiap karya adalah representasi dari dedikasi kami terhadap kualitas dan nilai warisan.
        </p>
      </div>
    </div>
  );
};

export default AboutUs;
