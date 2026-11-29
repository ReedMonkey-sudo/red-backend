import {
  date,
  timestamp,
  serial,
  boolean,
  integer,
  varchar,
  text,
} from "drizzle-orm/pg-core";
// import { family } from "@/modules/family/schema";
const tableName = "user";

const attributes = {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 50 }).notNull(),
  email: varchar("email", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 60 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  accountStatus: boolean("account_status").default(true),
  isActivated: boolean("is_activated").default(false).notNull(), // when the user is signed up set this to true if is guest then set this to the false
  location: varchar("location", { length: 255 }),
  facebookUrl: varchar("facebook_url", { length: 255 }),
  instagramUrl: varchar("instagram_url", { length: 255 }),
  twitterUrl: varchar("twitter_url", { length: 255 }),
  tiktokUrl: varchar("tiktok_url", { length: 255 }),
  linkedinUrl: varchar("linkedin_url", { length: 255 }),
  photo: text("photo"),
  country: varchar("country", { length: 100 }),
  deviceToken: text("device_token"),
  city: varchar("city", { length: 100 }),
  address: varchar("address", { length: 255 }),
  dob: date("date_of_birth"),
  zip: varchar("zip", { length: 20 }),
  familyId: integer("family_id"),
  // familyId: integer("family_id").references((): AnyPgColumn => family.id, { onDelete: "set null" }),
  relation: varchar("relation", { length: 50 }),
  foodPreference: varchar("food_preference", { length: 100 }),
  legalPhoto: text("legal_photo"),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().$onUpdate(() => new Date()),
};
export { tableName, attributes };
