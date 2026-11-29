import path from "path";
import multer, { type FileFilterCallback, type File as MulterFile } from "multer";
import { imageValidationExtensions, videoValidationExtensions } from "@/constant";

const storage = multer.memoryStorage();

const createFileFilter = (allowedExtensions: string[]) =>
  (_req: any, file: MulterFile, cb: FileFilterCallback) => {
    const originalExtension = path.extname(file.originalname).slice(1).toLowerCase();
    const mimeExtension = file.mimetype.split("/").pop()?.toLowerCase();
    const isValidExtension = allowedExtensions.includes(originalExtension);
    const isValidMime = mimeExtension
      ? allowedExtensions.includes(mimeExtension)
      : false;

    const allowsVideo = allowedExtensions.some((ext) =>
      videoValidationExtensions.includes(ext),
    );
    const allowsImage = allowedExtensions.some((ext) =>
      imageValidationExtensions.includes(ext),
    );

    const isVideoMime = allowsVideo && file.mimetype.startsWith("video/");
    const isImageMime = allowsImage && file.mimetype.startsWith("image/");

    if (!isValidExtension && !isValidMime && !isVideoMime && !isImageMime) {
      return cb(
        new Error(
          `Unsupported file type. Allowed extensions: ${allowedExtensions.join(", ")}`,
        ),
      );
    }
    cb(null, true);
  };

export const imageUpload = multer({
  storage,
  fileFilter: createFileFilter(imageValidationExtensions),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

export const mediaUpload = multer({
  storage,
  fileFilter: createFileFilter([...imageValidationExtensions, ...videoValidationExtensions]),
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

export default imageUpload;
