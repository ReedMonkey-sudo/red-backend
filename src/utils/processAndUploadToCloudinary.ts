import sharp from "sharp";
import heicConvert from "heic-convert";
import {
  uploadBufferToCloudinary,
  type UploadResult,
} from "./cloudinary";

interface ProcessAndUploadOptions {
  buffer: Buffer;
  mimetype: string;
  folder: string;
  publicId: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  stripExif?: boolean;
}

/**
 * Pre-processes an image/video with Sharp, then uploads to Cloudinary.
 *
 * For images: resizes if larger than maxWidth/maxHeight, converts to WebP,
 * compresses at the provided quality, and strips EXIF metadata.
 *
 * For non-images: passes through directly to Cloudinary without modification.
 *
 * If Sharp fails (e.g., corrupt/unsupported format), falls back to uploading
 * the original buffer.
 */
export const processAndUploadToCloudinary = async (
  options: ProcessAndUploadOptions,
): Promise<UploadResult> => {
  const {
    buffer,
    mimetype,
    folder,
    publicId,
    maxWidth = 1920,
    maxHeight = 1920,
    quality = 80,
    stripExif = true,
  } = options;

  // Pass videos and non-images straight through — Sharp only handles images
  if (!mimetype.startsWith("image/")) {
    const resourceType: "image" | "video" | "auto" = mimetype.startsWith("video/")
      ? "video"
      : "auto";
    return uploadBufferToCloudinary(buffer, folder, publicId, resourceType);
  }

  let processedBuffer: Buffer;

  try {
    const image = sharp(buffer);
    const metadata = await image.metadata();

    const needsResize =
      (metadata.width && metadata.width > maxWidth) ||
      (metadata.height && metadata.height > maxHeight);

    let pipeline = image.rotate(); // auto-correct orientation from EXIF

    if (needsResize) {
      pipeline = pipeline.resize({
        width: maxWidth,
        height: maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      });
    }

    pipeline = pipeline.webp({
      quality,
      effort: 4, // 0 (fastest) → 6 (best compression)
    });

    if (stripExif) {
      // strip all metadata except ICC color profile (optional: remove even that)
      pipeline = pipeline.withMetadata({});
    } else {
      pipeline = pipeline.withMetadata();
    }

    processedBuffer = await pipeline.toBuffer();

    // Safety fall-back: if Sharp somehow inflated the file, use the original
    if (processedBuffer.length > buffer.length * 0.95) {
      processedBuffer = buffer;
    }
  } catch (err) {
    // Sharp failed — most commonly HEIC/HEIF from iPhones, which sharp
    // can't decode. Convert to PNG first, then run the normal webp pipeline
    // so the stored file is always a displayable, right-sized webp.
    // Anything else falls back to the raw buffer so upload still succeeds.
    try {
      const pngBuffer = Buffer.from(
        (await heicConvert({
          buffer: buffer as any,
          format: "PNG",
          quality: 0.8,
        })) as any,
      );
      processedBuffer = await sharp(pngBuffer)
        .rotate()
        .resize({
          width: maxWidth,
          height: maxHeight,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality, effort: 4 })
        .withMetadata({})
        .toBuffer();
    } catch {
      processedBuffer = buffer;
    }
  }

  return uploadBufferToCloudinary(
    processedBuffer,
    folder,
    publicId,
    "image",
  );
};
