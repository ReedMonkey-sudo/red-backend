import db from "@/config/db/index"
import { readFileSync } from "fs"
import logger from "@/config/logger"
export type ValidationReturnType = {
  isValid: boolean,
  errors: string[],
  data: any
}
export const ErrorLiteral = {
  ALREADY_EXIST: "Error : Data already exists",
  UNAUTHORIZED: "UNAUTHORIZED:Cannot access the data ",


}
export const HTTP_ERROR_LITERALS = {
  GOOD: "SUCCESS: ",
  VALIDATIONERROR: "VALIDATION ERROR: ",
  BADREQUEST: "BADREQUEST: ",
  UNAUTHORIZED: "UNAUTHORIZED: ",
  FORBIDDEN: "FORBIDDEN: ",
  NOT_FOUND: "NOT FOUND: ",
  CONFLICT: "CONFLICT: ",
  VALIDATION_ERROR: "VALIDATION_ERROR: ",
  INTERNAL_SERVER_ERROR: "SOMETHING WENT WRONG: "
}
export const doesExistCheck = async (tableName: any, whereArray: [any]) => {
  const exist = await db.select().from(tableName).where(...whereArray)
  if (exist.length != 0 && exist.length > 0) {
    return true;
  } else {
    return false;
  }
}
export const image_from_link = async (imagelink: string) => {
  try {
    const image = await readFileSync(imagelink, { encoding: "base64" });
    const extension = imagelink.split(".").pop();
    return {
      base64: image,
      extension
    }
  }
  catch (err) {
    logger.error(err);
    return imagelink;
  }
}
export function generateRandomNumber(length: number = 10): number {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Canonical phone format is "+<dialCode>-<subscriber>", e.g. "+977-9812345678",
// which is what the app already sends. Applying this on every write and every
// lookup keeps a single representation per number, so the unique index and
// equality queries agree.
export function normalizePhone(phone?: string | null): string | null {
  if (!phone) return null;
  const trimmed = String(phone).trim();
  if (!trimmed) return null;

  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;

  // Stored phones always carry a leading "+", so add it when the caller omitted it.
  // Split off the country code: everything but the last 10 digits.
  if (digits.length <= 10) return `+${digits}`;

  const dialCode = digits.slice(0, digits.length - 10);
  const subscriber = digits.slice(-10);
  return `+${dialCode}-${subscriber}`;
}

export const formatDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const formattedDateTime = `${year}-${month}-${day}_${hours}:${minutes}:${seconds}`;
  return formattedDateTime;
};

export function calculateAge(dob: string | Date | null): number | null {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const hasHadBirthdayThisYear =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
  return hasHadBirthdayThisYear ? age : age - 1;
}
export function encodeCursor(c: { name: string; key: string }) {
  return Buffer.from(JSON.stringify(c)).toString("base64url");
}
export function decodeCursor(s: string): { name: string; key: string } {
  return JSON.parse(Buffer.from(s, "base64url").toString("utf8"));
}
