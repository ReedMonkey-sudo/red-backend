declare module "multer" {
  import type { Request } from "express";

  export interface File {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    buffer: Buffer;
    size: number;
  }

  export type FileFilterCallback = (error?: Error | null, acceptFile?: boolean) => void;

  export type StorageEngine = any;

  export interface Options {
    storage?: StorageEngine;
    fileFilter?: (req: Request, file: File, cb: FileFilterCallback) => void;
    limits?: {
      fileSize?: number;
    };
  }

  function multer(options?: Options): any;

  namespace multer {
    function memoryStorage(): StorageEngine;
  }

  export = multer;
}
