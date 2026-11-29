// middlewares/handleFileUpload.ts
import multer from "multer";
import { Request, Response, NextFunction } from "express";
import { processAndUploadToCloudinary } from "@/utils/processAndUploadToCloudinary"; // wherever this lives
import { buildEventImagePath } from "@/utils/cloudinary"
import { IAuthRequest } from "@/routes";
import logger from "@/config/logger";

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

interface FileFieldConfig {
    name: string;
    bodyKey: string;
    buildPath: (req: IAuthRequest) => { folder: string; publicId: string };
}
// middlewares/handleFileUpload.ts (
//  multer middle ware + our middleware to handle the upload to the cloudinary from the cache in the file
// )
export const handleFileUpload = (fields: FileFieldConfig[]) => [
    upload.fields(fields.map(({ name }: { name: string }) => ({ name, maxCount: 1 }))),  // Multer step

    async (req: IAuthRequest, res: Response, next: NextFunction) => {
        // Req files is populated by the multer middleware above
        const files = req.files as
            | Record<string, { buffer: Buffer; mimetype: string; size: number }[]>
            | undefined;
        if (!files) return next();

        for (const { name, bodyKey, buildPath } of fields) {
            const file = files[name]?.[0];
            if (!file) continue;

            const { folder, publicId } = buildPath(req);  // req.user.id, req.params.id चाहिने ठाउँ

            const result = await processAndUploadToCloudinary({
                buffer: file.buffer,
                mimetype: file.mimetype,
                folder,
                publicId,
            });
            logger.debug(`File uploaded to Cloudinary: ${result.url} (publicId: ${result.publicId})`);
            req.body[bodyKey] = result.url;  // ← यहाँ नै URL body मा राखिन्छ
        }
        next();
    },
];