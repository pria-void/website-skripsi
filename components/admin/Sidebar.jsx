// file: components/admin/SideBar.jsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PackagePlus,
  ListOrdered,
  ShoppingCart,
  MessageSquare,
  Users,
  BarChart3,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";

const SideBar = () => {
  const pathname = usePathname();
  const { userData, role, isLoading } = useAppContext();

  // Daftar menu baru dengan icon dari Lucide
  const menuItems = role === "admin" ? [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Add Product", path: "/admin/add-product", icon: PackagePlus },
    { name: "Product List", path: "/admin/product-list", icon: ListOrdered },
    { name: "Orders", path: "/admin/orders", icon: ShoppingCart },
    { name: "Consultations", path: "/admin/konsultasi", icon: MessageSquare },
    { name: "Manage Users", path: "/admin/users", icon: Users },
    { name: "Reports", path: "/admin/laporan", icon: BarChart3 },
  ] : [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },    
    { name: "Reports", path: "/admin/laporan", icon: BarChart3 },
  ];

  return (
    <div className="md:w-64 w-20 border-r min-h-screen bg-white text-gray-700 py-4 flex flex-col justify-between">
      <nav className="flex flex-col space-y-2 px-2">
        {menuItems.map((item) => {
          // Cek apakah path saat ini adalah path item atau sub-path dari item tersebut
          const isActive =
            pathname === item.path ||
            (item.path !== "/admin" && pathname.startsWith(item.path));
          const Icon = item.icon; // Ambil komponen ikon

          return (
            <Link href={item.path} key={item.name} passHref>
              <div
                className={`flex items-center py-3 px-4 gap-4 rounded-lg transition-colors duration-200 ${
                  isActive ? "bg-black text-white" : "hover:bg-gray-100"
                }`}
                title={item.name}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <p className="md:block hidden font-medium">{item.name}</p>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default SideBar;
