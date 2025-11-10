import React from "react";
import { assets } from "@/assets/assets";
import Image from "next/image";

const Footer = () => {
  return (
    <footer>
      <div className="flex flex-col md:flex-row items-start justify-center px-6 md:px-16 lg:px-32 gap-10 py-14 border-b border-gray-500/30 text-gray-500">
        <div className="w-4/5">
          <Image className="w-28 md:w-32" src={assets.logo} alt="logo" />
          <p className="mt-6 text-sm">
            Wanabatik adalah platform penyedia kain batik dengan berbagai motif khas daerah Indonesia. 
            Kami menghadirkan kualitas terbaik dan desain autentik untuk memenuhi kebutuhan gaya Anda, 
            baik untuk acara formal maupun sehari-hari.
          </p>
        </div>

        <div className="w-1/2 flex items-center justify-start md:justify-center">
          <div>
            <h2 className="font-medium text-gray-900 mb-5">Company</h2>
            <ul className="text-sm space-y-2">
              <li>
                <a className="hover:underline transition" href="#">Home</a>
              </li>
              <li>
                <a className="hover:underline transition" href="all-products">products</a>
              </li>
              <li>
                <a className="hover:underline transition" href="AboutUs.jsx">About</a>
              </li>
              <li>
                <a className="hover:underline transition" href="#">Contact</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="w-1/2 flex items-start justify-start md:justify-center">
          <div>
            <h2 className="font-medium text-gray-900 mb-5">Get in touch</h2>
            <div className="text-sm space-y-2">
              <p>+62 895-4019-54069</p>
              <p>priaabdullah@unbaja.ac.id</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;