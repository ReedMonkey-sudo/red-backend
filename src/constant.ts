import { pgEnum } from "drizzle-orm/pg-core/columns/enum";
import path from "path";

export const imageValidationExtensions = [
  "png",
  "jpg",
  "jpeg",
  "gif",
  "svg",
  "heic",
  "heif",
  "webp",
];
export const videoValidationExtensions = [
  "mp4",
  "mov",
  "avi",
  "mkv",
  "webm",
  "3gp",
  "3gpp",
  "ogg",
  "m4v",
  "quicktime",
  "x-msvideo",
  "x-matroska",
];

export const role = {
  user: "user",
  admin: "admin",
  staff: "staff",
  
};

export const staffRoleEnum = pgEnum("staff_role", [
  "super_admin",
  "admin",
  "consultant",
  "documentation_officer",
  "visa_officer",
  "accountant",
  "receptionist",
  "marketing_officer",
]);

export const employmentStatusEnum = pgEnum("employment_status", [
  "active",
  "inactive",
  "on_leave",
  "terminated",
]);