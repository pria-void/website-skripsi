import prisma from "@/lib/prisma";
import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "wanabatik" });

export const synUserCreation = inngest.createFunction(
  {
    id: "syn-user-from-clerk-prisma",
  },
  { event: "clerk/user.created" },
  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;

    const userData = {
      id: id,
      email_pelanggan: email_addresses[0].email_address,
      nama_pelanggan: `${first_name || ""} ${last_name || ""}`.trim(),
      imageUrl: image_url,
      id_actor: 1,
    };

    await prisma.user.create({
      data: userData,
    });

    return { message: `User ${userData.id} created successfully.` };
  }
);

export const synUserUpdation = inngest.createFunction(
  {
    id: "update-user-from-clerk-prisma",
  },
  { event: "clerk/user.updated" },
  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;

    const userData = {
      email_pelanggan: email_addresses[0].email_address,
      nama_pelanggan: `${first_name || ""} ${last_name || ""}`.trim(),
      imageUrl: image_url,
    };

    await prisma.user.update({
      where: { id: id },
      data: userData,
    });

    return { message: `User ${id} updated successfully.` };
  }
);

export const synUserDeletion = inngest.createFunction(
  {
    id: "delete-user-with-clerk-prisma",
  },
  { event: "clerk/user.deleted" },
  async ({ event }) => {
    const { id } = event.data;

    if (!id) {
      console.warn("Delete event received without a user ID.");
      return { message: "No user ID provided." };
    }

    try {
      await prisma.user.delete({
        where: { id: id },
      });
      return { message: `User ${id} deleted successfully.` };
    } catch (error) {
      if (error.code === "P2025") {
        console.log(
          `User with ID ${id} not found for deletion. It might have been already deleted.`
        );
        return { message: `User ${id} not found.` };
      }

      throw error;
    }
  }
);
