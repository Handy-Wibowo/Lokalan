import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_PRODUCT_IMAGE_BYTES = 4 * 1024 * 1024;

const uploadUrlPrefix = "/uploads/products/";
const uploadDirectory = path.join(
  process.cwd(),
  "public",
  "uploads",
  "products",
);

type ProductImageExtension = "jpg" | "png" | "webp";

export type ProductUploadResult =
  | { ok: true; url: string }
  | { ok: false; reason: "empty" | "too-large" | "unsupported" };

function detectImageExtension(bytes: Buffer): ProductImageExtension | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpg";
  }

  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

function mimeMatchesExtension(type: string, extension: ProductImageExtension) {
  return (
    (extension === "jpg" && type === "image/jpeg") ||
    (extension === "png" && type === "image/png") ||
    (extension === "webp" && type === "image/webp")
  );
}

export async function storeProductUpload(
  file: File,
): Promise<ProductUploadResult> {
  if (!file.size) return { ok: false, reason: "empty" };
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    return { ok: false, reason: "too-large" };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = detectImageExtension(bytes);
  if (!extension || !mimeMatchesExtension(file.type, extension)) {
    return { ok: false, reason: "unsupported" };
  }

  await mkdir(uploadDirectory, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(uploadDirectory, filename), bytes, { flag: "wx" });

  return { ok: true, url: `${uploadUrlPrefix}${filename}` };
}

export async function deleteProductUpload(url: string | null | undefined) {
  if (!url?.startsWith(uploadUrlPrefix)) return;

  const filename = path.basename(url);
  if (`${uploadUrlPrefix}${filename}` !== url) return;

  try {
    await unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
