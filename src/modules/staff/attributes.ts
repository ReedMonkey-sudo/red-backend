
import { employmentStatusEnum, staffRoleEnum } from "@/constant";
import {
  pgEnum,
  serial,
  boolean,
  integer,
  varchar,
  text,
  date,
  timestamp,
} from "drizzle-orm/pg-core";

// STAFF ROLE ENUM


// EMPLOYMENT STATUS ENUM


// STAFF TABLE
const tableName = "staff";

const attributes = {
  // 1. BASIC INFORMATION
  id: serial("id").primaryKey(),

  staffCode: varchar("staff_code", { length: 30 })
    .notNull()
    .unique(),

  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),

  email: varchar("email", { length: 150 })
    .notNull()
    .unique(),

  phone: varchar("phone", { length: 20 })
    .notNull()
    .unique(),

  alternativePhone: varchar("alternative_phone", { length: 20 }),

  gender: varchar("gender", { length: 20 }),
  dateOfBirth: date("date_of_birth"),

  address: varchar("address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),

  profilePhoto: text("profile_photo"),

  // 2. ACCOUNT INFORMATION
  password: varchar("password", { length: 255 }).notNull(),

  role: staffRoleEnum("role")
    .notNull()
    .default("consultant"),

  accountStatus: boolean("account_status")
    .notNull()
    .default(true),

  isEmailVerified: boolean("is_email_verified")
    .notNull()
    .default(false),

  lastLoginAt: timestamp("last_login_at", {
    withTimezone: true,
  }),

  // 3. EMPLOYMENT INFORMATION
  designation: varchar("designation", { length: 100 }),

  department: varchar("department", { length: 100 }),

  employmentStatus: employmentStatusEnum("employment_status")
    .notNull()
    .default("active"),

  employmentType: varchar("employment_type", { length: 50 }),

  joiningDate: date("joining_date"),

  leavingDate: date("leaving_date"),

  managerId: integer("manager_id"),

  // 4. CONSULTANT INFORMATION
  specialization: varchar("specialization", { length: 255 }),

  assignedCountries: text("assigned_countries"),

  languages: text("languages"),

  experienceYears: integer("experience_years"),

  // 5. ADDITIONAL INFORMATION
  emergencyContactName: varchar("emergency_contact_name", {
    length: 100,
  }),

  emergencyContactPhone: varchar("emergency_contact_phone", {
    length: 20,
  }),

  notes: text("notes"),

  // 6. TIMESTAMPS
  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  })
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export { tableName, attributes };
