import {
  date,
  timestamp,
  serial,
  boolean,
  integer,
  varchar,
  text,
  numeric,
} from "drizzle-orm/pg-core";

const tableName = "users";

const attributes = {
  // 1. BASIC INFORMATION
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),

  dateOfBirth: date("date_of_birth"),
  gender: varchar("gender", { length: 20 }),
  nationality: varchar("nationality", { length: 100 }),

  location: varchar("location", { length: 255 }),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  address: varchar("address", { length: 255 }),

  photo: text("photo"),
  legalPhoto: text("legal_photo"),

  // 2. FAMILY INFORMATION
  fatherName: varchar("father_name", { length: 100 }),
  fatherOccupation: varchar("father_occupation", { length: 150 }),
  fatherContact: varchar("father_contact", { length: 20 }),

  motherName: varchar("mother_name", { length: 100 }),
  motherOccupation: varchar("mother_occupation", { length: 150 }),
  motherContact: varchar("mother_contact", { length: 20 }),

  guardianName: varchar("guardian_name", { length: 100 }),
  guardianOccupation: varchar("guardian_occupation", { length: 150 }),
  guardianContact: varchar("guardian_contact", { length: 20 }),

  maritalStatus: varchar("marital_status", { length: 30 }),

  // 3. FINANCIAL INFORMATION
  annualFamilyIncome: numeric("annual_family_income", {
    precision: 15,
    scale: 2,
  }),

  incomeCurrency: varchar("income_currency", { length: 10 }).default("NPR"),

  sponsorName: varchar("sponsor_name", { length: 150 }),
  sponsorRelationship: varchar("sponsor_relationship", { length: 100 }),
  sponsorOccupation: varchar("sponsor_occupation", { length: 150 }),
  sponsorAnnualIncome: numeric("sponsor_annual_income", {
    precision: 15,
    scale: 2,
  }),

  // 4. EDUCATIONAL BACKGROUND
  highestEducation: varchar("highest_education", { length: 50 }),
  institutionName: varchar("institution_name", { length: 200 }),
  educationBoard: varchar("education_board", { length: 100 }),

  graduationYear: integer("graduation_year"),
  academicPercentage: numeric("academic_percentage", {
    precision: 5,
    scale: 2,
  }),
  academicGpa: numeric("academic_gpa", {
    precision: 4,
    scale: 2,
  }),

  // 5. STUDY PREFERENCES
  firstChoiceCountry: varchar("first_choice_country", { length: 100 }),
  secondChoiceCountry: varchar("second_choice_country", { length: 100 }),
  thirdChoiceCountry: varchar("third_choice_country", { length: 100 }),

  preferredCourse: varchar("preferred_course", { length: 200 }),
  secondPreferredCourse: varchar("second_preferred_course", {
    length: 200,
  }),

  preferredStudyLevel: varchar("preferred_study_level", { length: 50 }),
  preferredIntake: varchar("preferred_intake", { length: 50 }),

  estimatedBudget: numeric("estimated_budget", {
    precision: 15,
    scale: 2,
  }),
  budgetCurrency: varchar("budget_currency", { length: 10 }).default("NPR"),

  // 6. ACCOUNT INFORMATION
  accountStatus: boolean("account_status").default(true),
  isActivated: boolean("is_activated").default(false).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow().$onUpdate(() => new Date()),
};

export { tableName, attributes };