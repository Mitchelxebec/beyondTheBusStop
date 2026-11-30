// ─── Shared client-side image validation ───────────────────────────────────────
// Used by listing photo uploads (CreateListing, EditListingModal) and the vendor
// avatar upload (VendorProfile). The backend remains the source of truth.

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const ALLOWED_IMAGE_EXTENSIONS = [".jpeg", ".jpg", ".png", ".webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

/** Value for <input type="file" accept=…>. */
export const IMAGE_ACCEPT_ATTR = "image/jpeg,image/png,image/webp";

/**
 * Returns an error message if the file is not an allowed image type or is
 * larger than 5MB, otherwise null.
 */
export function validateImageFile(file: File): string | null {
  const dot = file.name.lastIndexOf(".");
  const extension = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  const typeOk = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type);
  // Some platforms report an empty MIME type; fall back to the extension then.
  const extOk = !file.type && (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(extension);
  if (!typeOk && !extOk) {
    return "Only JPEG, PNG, and WEBP images are supported.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image file size must be less than 5MB.";
  }
  return null;
}

/**
 * Splits files into valid ones and the first validation error (if any).
 */
export function partitionImageFiles(files: File[]): { valid: File[]; error: string | null } {
  const valid: File[] = [];
  let error: string | null = null;
  for (const file of files) {
    const err = validateImageFile(file);
    if (err) {
      error ??= `${file.name}: ${err}`;
    } else {
      valid.push(file);
    }
  }
  return { valid, error };
}
