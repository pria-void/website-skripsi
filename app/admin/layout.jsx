"use client";
import Navbar from "@/components/admin/Navbar";
import Sidebar from "@/components/admin/Sidebar";
import { AppContextProvider } from "@/context/AppContext";
import React, { useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const Layout = ({ children }) => {
  const { userData, role, isLoading } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (role === "admin" || role === "owner") {
      console.log("admin");
    } else {
      toast.error("You are not authorized to access this page");
      router.push("/");
    }
  }, [userData]);

  if (isLoading || ["admin", "owner"].indexOf(role) === -1)
    return (
      <div className="min-h-screen flex items-center justify-center w-full">
        Loading...
      </div>
    );

  return (
    <div>
      <AppContextProvider>
        <Navbar />
        <div className="flex w-full">
          <Sidebar />
          {children}
        </div>
      </AppContextProvider>
    </div>
  );
};

export default Layout;
