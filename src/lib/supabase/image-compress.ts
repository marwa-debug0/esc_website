"use client";

import { createBrowserSupabase } from "./client";

/**
 * Compresses an image file client-side before uploading to Supabase Storage
 * (or returns a compact WebP/JPEG data URL when running in local seed mode).
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1400,
  quality = 0.8
): Promise<{ blob: Blob; extension: string; dataUrl: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const mime = "image/webp";
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("Compression failed"));
      },
      mime,
      quality
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(blob);
  });

  return { blob, extension: "webp", dataUrl };
}

export async function uploadClubImage(file: File, folder: string): Promise<string> {
  const { blob, extension, dataUrl } = await compressImageFile(file);
  const supabase = createBrowserSupabase();
  if (!supabase) {
    return dataUrl;
  }

  const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const { error } = await supabase.storage
    .from("esc-media")
    .upload(filename, blob, {
      contentType: `image/${extension}`,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage.from("esc-media").getPublicUrl(filename);
  return data.publicUrl;
}
