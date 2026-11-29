import {
  v2 as cloudinary,
  type UploadApiResponse,
  type UploadApiErrorResponse,
  type UploadApiOptions,
} from "cloudinary";
import env from "@/config/env";

// ─── Configuration ────────────────────────────────────────────────────────────
const isSignedUpload = !!env.CLOUDINARY_API_KEY && !!env.CLOUDINARY_API_SECRET;
if (isSignedUpload) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

// ─── Upload ───────────────────────────────────────────────────────────────────
const UPLOAD_TIMEOUT_MS = 180000;

interface UploadResult {
  url: string;
  publicId: string;
}

class CloudinaryUploadError extends Error {
  constructor(
    message: string,
    public override readonly cause?: unknown,
  ) {
    super(message);
    this.name = "CloudinaryUploadError";
  }
}

const uploadBufferToCloudinary = async (
  buffer: Buffer,
  folder: string,
  publicId: string,
  resourceType: "image" | "video" | "auto" = "image",
): Promise<UploadResult> => {
  const uploadOptions: UploadApiOptions = {
    folder,
    public_id: publicId,
    resource_type: resourceType,
    overwrite: true,
  };

  // Only pass upload_preset if explicitly uploading an image or if unsigned,
  // since custom presets with image-only transformations (e.g. g_auto) break video uploads.
  if (env.CLOUDINARY_UPLOAD_PRESET && resourceType === "image") {
    uploadOptions.upload_preset = env.CLOUDINARY_UPLOAD_PRESET;
  }

  if (resourceType === "image") {
    uploadOptions.format = "webp";
    uploadOptions.quality = "auto";
  }

  if (resourceType === "video") {
    uploadOptions.format = "mp4";
  }

  const uploadPromise = new Promise<UploadResult>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
        if (error) {
          return reject(
            new CloudinaryUploadError(
              `Cloudinary upload failed: ${error.message || "unknown error"}`,
              error,
            ),
          );
        }
        if (!result?.secure_url) {
          return reject(
            new CloudinaryUploadError("Cloudinary upload returned no URL"),
          );
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );

    stream.end(buffer);
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    const timer = setTimeout(() => {
      reject(new CloudinaryUploadError("Cloudinary upload timed out"));
    }, UPLOAD_TIMEOUT_MS);
    // Ensure timer doesn't keep process alive unnecessarily
    timer.unref?.();
  });

  return Promise.race([uploadPromise, timeoutPromise]);
};

// ─── Delete ───────────────────────────────────────────────────────────────────
const deleteFromCloudinary = async (
  publicId: string,
  resourceType: "image" | "video" = "image",
): Promise<boolean> => {
  return new Promise<boolean>((resolve, reject) => {
    cloudinary.uploader.destroy(
      publicId,
      { resource_type: resourceType },
      (error: any, result: { result?: string }) => {
        if (error) {
          return reject(
            new CloudinaryUploadError(
              `Cloudinary delete failed: ${error.message || "unknown error"}`,
              error,
            ),
          );
        }
        resolve(result?.result === "ok" || result?.result === "not found");
      },
    );
  });
};

// ─── List ─────────────────────────────────────────────────────────────────────
const listResourcesInFolder = async (
  folder: string,
  maxResults = 100,
): Promise<UploadApiResponse[]> => {
  const resourceTypes: Array<"image" | "video"> = ["image", "video"];
  const resources: UploadApiResponse[] = [];

  for (const resourceType of resourceTypes) {
    const items = await new Promise<UploadApiResponse[]>((resolve, reject) => {
      cloudinary.api.resources(
        {
          type: "upload",
          prefix: folder,
          resource_type: resourceType,
          max_results: maxResults,
        },
        (error: any, result: { resources?: UploadApiResponse[] }) => {
          if (error) {
            return reject(
              new CloudinaryUploadError(
                `Cloudinary list failed for ${resourceType}: ${error.message || "unknown error"}`,
                error,
              ),
            );
          }
          resolve(result?.resources || []);
        },
      );
    });
    resources.push(...items);
  }

  return resources;
};

// ─── Shared path helpers (keep upload / delete paths consistent) ────────────
const buildEventImagePath = (eventId: string | number, timestamp: number) => ({
  folder: "event",
  publicId: `event-${eventId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildRoomImagePath = (roomId: string | number, timestamp: number) => ({
  folder: "room",
  publicId: `room-${roomId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildGalleryPath = (
  eventId: string | number,
  userId: string | number,
  timestamp: number,
) => ({
  folder: `gallery/event-${eventId}`,
  publicId: `gallery-${userId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildVendorGalleryPath = (
  vendorId: string | number,
  userId: string | number,
  timestamp: number,
) => ({
  folder: `gallery/vendor-${vendorId}`,
  publicId: `gallery-${userId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildUserPhotoPath = (
  userId: string | number,
  field: "photo" | "legal",
  timestamp: number,
) => ({
  folder: "user/profile",
  publicId: `user-${userId}-${field}-${timestamp}`,
});

const buildBusinessMediaPath = (
  businessId: string | number,
  field: "cover",
  timestamp: number,
) => ({
  folder: "business",
  publicId: `business-${businessId}-${field}-${timestamp}`,
});

const buildTaglineImagePath = (
  userId: string | number,
  timestamp: number,
) => ({
  folder: "tagline",
  publicId: `tagline-${userId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildMarketplaceImagePath = (
  businessId: string | number,
  userId: string | number,
  timestamp: number,
) => ({
  folder: `marketplace/business-${businessId}`,
  publicId: `listing-${userId}-${timestamp}-${Math.round(Math.random() * 10000)}`,
});

const buildGalleryFullPublicId = (folder: string, publicId: string) =>
  `${folder}/${publicId}`;

export {
  cloudinary,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
  listResourcesInFolder,
  buildEventImagePath,
  buildRoomImagePath,
  buildGalleryPath,
  buildVendorGalleryPath,
  buildUserPhotoPath,
  buildBusinessMediaPath,
  buildTaglineImagePath,
  buildMarketplaceImagePath,
  buildGalleryFullPublicId,
  CloudinaryUploadError,
  type UploadResult,
};
