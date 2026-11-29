import { numericStringSchema } from "@/utils/baseValidation";
import z from "zod";

const optionalString = (maxLength = Number.MAX_SAFE_INTEGER) =>
  z.string().max(maxLength).nullable().optional();
const optionalNumeric = numericStringSchema.nullable().optional();
const optionalDate = z
  .union([z.date(), z.string().datetime(), z.string().date()])
  .transform((value) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10),
  )
  .nullable()
  .optional();

const profileFields = {
  username: z.string().min(1).max(100).optional(),
  email: z.string().email().max(100).optional(),
  phone: z.string().min(1).max(20).optional(),
  dateOfBirth: optionalDate,
  gender: optionalString(20),
  nationality: optionalString(100),
  location: optionalString(255),
  country: optionalString(100),
  city: optionalString(100),
  address: optionalString(255),
  photo: optionalString(),
  legalPhoto: optionalString(),
  fatherName: optionalString(100),
  fatherOccupation: optionalString(150),
  fatherContact: optionalString(20),
  motherName: optionalString(100),
  motherOccupation: optionalString(150),
  motherContact: optionalString(20),
  guardianName: optionalString(100),
  guardianOccupation: optionalString(150),
  guardianContact: optionalString(20),
  maritalStatus: optionalString(30),
  annualFamilyIncome: optionalNumeric,
  incomeCurrency: optionalString(10),
  sponsorName: optionalString(150),
  sponsorRelationship: optionalString(100),
  sponsorOccupation: optionalString(150),
  sponsorAnnualIncome: optionalNumeric,
  highestEducation: optionalString(50),
  institutionName: optionalString(200),
  educationBoard: optionalString(100),
  graduationYear: z.coerce.number().int().nullable().optional(),
  academicPercentage: optionalNumeric,
  academicGpa: optionalNumeric,
  firstChoiceCountry: optionalString(100),
  secondChoiceCountry: optionalString(100),
  thirdChoiceCountry: optionalString(100),
  preferredCourse: optionalString(200),
  secondPreferredCourse: optionalString(200),
  preferredStudyLevel: optionalString(50),
  preferredIntake: optionalString(50),
  estimatedBudget: optionalNumeric,
  budgetCurrency: optionalString(10),
};

const loginValidationSchema = z.object({
  phone: z.string().nonempty(),
  password: z.string().nonempty(),
});

const changePasswordValidationSchema = z.object({
  currentPassword: z.string().min(8).nonempty(),
  newPassword: z.string().min(8).nonempty(),
  confirmPassword: z.string(),
});

const updateProfileValidationSchema = z
  .object(profileFields)
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for profile update",
  });

const validationSchema = z.object({
  ...profileFields,
  username: z.string().min(1).max(100),
  email: z.string().email("Invalid email address").max(100),
  password: z.string().min(8).max(255).optional(),
  phone: z.string().min(10).max(20).default(`${Date.now()}`),
  accountStatus: z.boolean().optional(),
  isActivated: z.boolean().optional(),
});

type createUserType = z.infer<typeof validationSchema>;
type loginType = z.infer<typeof loginValidationSchema>;
type updateProfileType = z.infer<typeof updateProfileValidationSchema>;

export {
  changePasswordValidationSchema,
  loginValidationSchema,
  updateProfileValidationSchema,
  validationSchema,
  type createUserType,
  type loginType,
  type updateProfileType,
};
