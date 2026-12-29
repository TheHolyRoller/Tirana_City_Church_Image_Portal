const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;

export const ACCEPTED_IMAGE_FORMATS = ["JPEG", "PNG", "WebP", "GIF"] as const;
export const ACCEPTED_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function isAllowedImage(file: File) {
  return ALLOWED_TYPES.has(file.type) && file.size > 0 && file.size <= MAX_BYTES;
}

export function imageKey(fileName: string) {
  const safeName = fileName.replaceAll(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) || "image";
  return `uploads/${crypto.randomUUID()}-${safeName}`;
}

export function isSafeImageKey(key: string) {
  return key.startsWith("uploads/") && !key.includes("..") && !key.includes("\\");
}

export function parseExpiry(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const trimmed = value.trim();
  const expiresAt = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00`)
    : new Date(trimmed);
  if (Number.isNaN(expiresAt.getTime())) {
    return "invalid";
  }
  if (expiresAt.getTime() <= Date.now()) {
    return "past";
  }
  return expiresAt.toISOString();
}

export function isExpired(expiresAt: string | undefined) {
  if (!expiresAt) {
    return false;
  }
  const time = Date.parse(expiresAt);
  return Number.isNaN(time) || time <= Date.now();
}

export function imageUrl(origin: string, key: string) {
  return `${origin}/api/images/${key}`;
}

export { MAX_BYTES };
