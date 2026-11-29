import staff from "./schema";

const selectQuery = {
  id: staff.id,
  staffCode: staff.staffCode,
  firstName: staff.firstName,
  lastName: staff.lastName,
  email: staff.email,
  phone: staff.phone,
  alternativePhone: staff.alternativePhone,
  gender: staff.gender,
  dateOfBirth: staff.dateOfBirth,
  address: staff.address,
  city: staff.city,
  country: staff.country,
  profilePhoto: staff.profilePhoto,
  role: staff.role,
  accountStatus: staff.accountStatus,
  isEmailVerified: staff.isEmailVerified,
  lastLoginAt: staff.lastLoginAt,
  designation: staff.designation,
  department: staff.department,
  employmentStatus: staff.employmentStatus,
  employmentType: staff.employmentType,
  joiningDate: staff.joiningDate,
  leavingDate: staff.leavingDate,
  managerId: staff.managerId,
  specialization: staff.specialization,
  assignedCountries: staff.assignedCountries,
  languages: staff.languages,
  experienceYears: staff.experienceYears,
  emergencyContactName: staff.emergencyContactName,
  emergencyContactPhone: staff.emergencyContactPhone,
  notes: staff.notes,
  createdAt: staff.createdAt,
  updatedAt: staff.updatedAt,
};

const authSelectQuery = {
  ...selectQuery,
  password: staff.password,
};

export default {
  authSelectQuery,
  selectQuery,
};
