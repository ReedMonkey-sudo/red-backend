import logger from "@/config/logger";
import { deleteFromCloudinary } from "./cloudinary";

// ─── RULE: images must ALWAYS be removed when their row is deleted ──────────
// Uploads live in Cloudinary, rows live in Postgres. Deleting a row does NOT
// delete its file — so EVERY delete service that owns an image (tagline
// photo, gallery item, event banner, …) MUST call cleanupImageUrl(storedUrl)
// right after deleting the DB row. Skipping this orphans billable storage.
//
// The helper is best-effort by design: it never throws, so a failed cleanup
// can never fail (or roll back) the delete itself. Non-Cloudinary URLs
// (external links, local paths) are skipped silently.

// secure_url looks like:
// https://res.cloudinary.com/<cloud>/image/upload/v123/tagline/tagline-1-....webp
// Destroy needs the public id: everything after /upload/, minus version + extension.
export const extractCloudinaryPublicId = (url: string): string | null => {
    if (!url.includes("res.cloudinary.com")) return null;
    const marker = "/upload/";
    const idx = url.indexOf(marker);
    if (idx === -1) return null;
    let path = url.slice(idx + marker.length).split("?")[0] ?? "";
    path = path.replace(/^v\d+\//, "");
    const dot = path.lastIndexOf(".");
    if (dot > 0) path = path.slice(0, dot);
    return path || null;
};

export const cleanupImageUrl = async (
    imageUrl?: string | null,
    resourceType: "image" | "video" = "image",
): Promise<void> => {
    if (!imageUrl) return;
    const publicId = extractCloudinaryPublicId(imageUrl);
    if (!publicId) return;
    try {
        await deleteFromCloudinary(publicId, resourceType);
    } catch (err: any) {
        logger.warn("Image cleanup failed for %s: %s", publicId, err?.message ?? err);
    }
};
