import dotenv from "dotenv";
dotenv.config();

interface EnvConfig {
  APP_NAME: string;
  MODE: "development" | "production" | "test";
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  TIMEZONE: string;
  SMS_AUTH_TOKEN?: string;
  MAIL_SERVICE?: string;
  MAIL_HOST?: string;
  MAIL_PORT?: string;
  MAIL_USER?: string;
  MAIL_PASSWORD?: string;
  REDIS_HOST?: string;
  REDIS_PORT?: string;
  REDIS_PASSWORD?: string;
  REDIS_USER?: string;
  REDIS_TLS?: string;
  FRONTEND_URL?: string;
  API_KEY?: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  CLOUDINARY_UPLOAD_PRESET?: string;
}

const env: EnvConfig = {
  APP_NAME: process.env.APP_NAME || "",
  MODE: (process.env.MODE as EnvConfig["MODE"]) || "development",
  PORT: Number(process.env.PORT) || 9000,
  DATABASE_URL: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  TIMEZONE: process.env.TIMEZONE || "Asia/Kathmandu",
  SMS_AUTH_TOKEN: process.env.SMS_AUTH_TOKEN,
  MAIL_SERVICE: process.env.MAIL_SERVICE,
  MAIL_HOST: process.env.MAIL_HOST,
  MAIL_PORT: process.env.MAIL_PORT,
  MAIL_USER: process.env.MAIL_USER,
  // Bun expands `$VAR` in .env at preload (turning e.g. `J0$e4...` into `J0`),
  // while plain dotenv keeps a `\$` escape literally. Accept `\$` in the file
  // and normalize to `$` so both runtimes (bun dev / node dist) get the real password.
  MAIL_PASSWORD: (process.env.MAIL_PASSWORD || process.env.MAIL_PASS || "").replace(
    /\\\$/g,
    "$",
  ) || undefined,
  REDIS_HOST: process.env.REDIS_HOST || "127.0.0.1",
  REDIS_PORT: process.env.REDIS_PORT || "6379",
  REDIS_USER: process.env.REDIS_USER,
  REDIS_TLS: process.env.REDIS_TLS,
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  API_KEY: process.env.API_KEY,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  CLOUDINARY_UPLOAD_PRESET: process.env.CLOUDINARY_UPLOAD_PRESET,
};

if (!env.CLOUDINARY_CLOUD_NAME) {
  throw new Error(
    "Cloudinary cloud name is not configured. Set CLOUDINARY_CLOUD_NAME in your environment variables."
  );
}

export default env;
