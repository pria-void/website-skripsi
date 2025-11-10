import React from "react";

import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import { useClerk, UserButton } from "@clerk/nextjs";
import { assets, BagIcon, BoxIcon, CartIcon, HomeIcon } from "@/assets/assets";

const Navbar = () => {
  const { isAdmin, router, user } = useAppContext();

  return (
    <div className="flex items-center px-4 md:px-8 py-3 justify-between border-b sticky top-0 bg-white z-40">
      <Image
        onClick={() => router.push("/")}
        className="w-28 lg:w-32 cursor-pointer"
        src={assets.logo}
        alt=""
      />
      <div>
        {user ? (
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Action
                label="Home"
                labelIcon={<HomeIcon />}
                onClick={() => router.push("/")}
              />
            </UserButton.MenuItems>
          </UserButton>
        ) : (
          <button
            onClick={openSignIn}
            className="flex items-center gap-2 hover:text-blue-600 transition"
          >
            <Image src={assets.user_icon} alt="user icon" />
            Account
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;
