// file: app/api/upload/route.js
import { NextResponse } from "next/server";
import { UTApi } from "uploadthing/server";

// Inisialisasi UTApi dengan API key Anda
const utapi = new UTApi({
  apiKey: process.env.UPLOADTHING_SECRET, // Pastikan ini ada di .env.local
});

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    // Mengunggah file ke UploadThing
    const response = await utapi.uploadFiles(file);

    // Cek jika ada error saat upload
    if (response.error) {
      console.error("UploadThing Error:", response.error);
      return NextResponse.json(
        { error: "Failed to upload file." },
        { status: 500 }
      );
    }

    // Jika berhasil, kirim kembali URL file yang telah diunggah
    const { url } = response.data;
    return NextResponse.json({ url: url }, { status: 200 });
  } catch (error) {
    console.error("Upload API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
