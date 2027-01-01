import { api } from "./api";

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Returns what's wrong with a chosen photo, or nothing. The server checks again. */
export function photoProblem(file: File) {
  if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP photo.";
  if (file.size > MAX_PHOTO_BYTES) return "Choose a photo smaller than 4 MB.";
  return undefined;
}

/** Sends a photo through the server to ImgBB and returns its address. */
export async function uploadPhoto(kind: "profile" | "service", file: File) {
  const body = new FormData();
  body.set("image", file);
  const { url } = await api<{ url: string }>(`/uploads/${kind}`, { method: "POST", body });
  return url;
}
