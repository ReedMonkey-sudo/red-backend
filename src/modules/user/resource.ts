export interface UserColumn {
  id: number;
  username: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
  gender: string | null;
  nationality: string | null;
  location: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  photo: string | null;
  legalPhoto: string | null;
  fatherName: string | null;
  fatherOccupation: string | null;
  fatherContact: string | null;
  motherName: string | null;
  motherOccupation: string | null;
  motherContact: string | null;
  guardianName: string | null;
  guardianOccupation: string | null;
  guardianContact: string | null;
  maritalStatus: string | null;
  annualFamilyIncome: string | null;
  incomeCurrency: string | null;
  sponsorName: string | null;
  sponsorRelationship: string | null;
  sponsorOccupation: string | null;
  sponsorAnnualIncome: string | null;
  highestEducation: string | null;
  institutionName: string | null;
  educationBoard: string | null;
  graduationYear: number | null;
  academicPercentage: string | null;
  academicGpa: string | null;
  firstChoiceCountry: string | null;
  secondChoiceCountry: string | null;
  thirdChoiceCountry: string | null;
  preferredCourse: string | null;
  secondPreferredCourse: string | null;
  preferredStudyLevel: string | null;
  preferredIntake: string | null;
  estimatedBudget: string | null;
  budgetCurrency: string | null;
  accountStatus: boolean | null;
  isActivated: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}
class Resource {
  static toJson(user: UserColumn): Partial<UserColumn> {
    const data: Partial<UserColumn> = {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      nationality: user.nationality,
      location: user.location,
      country: user.country,
      city: user.city,
      address: user.address,
      photo: user.photo,
      legalPhoto: user.legalPhoto,
      fatherName: user.fatherName,
      fatherOccupation: user.fatherOccupation,
      fatherContact: user.fatherContact,
      motherName: user.motherName,
      motherOccupation: user.motherOccupation,
      motherContact: user.motherContact,
      guardianName: user.guardianName,
      guardianOccupation: user.guardianOccupation,
      guardianContact: user.guardianContact,
      maritalStatus: user.maritalStatus,
      annualFamilyIncome: user.annualFamilyIncome,
      incomeCurrency: user.incomeCurrency,
      sponsorName: user.sponsorName,
      sponsorRelationship: user.sponsorRelationship,
      sponsorOccupation: user.sponsorOccupation,
      sponsorAnnualIncome: user.sponsorAnnualIncome,
      highestEducation: user.highestEducation,
      institutionName: user.institutionName,
      educationBoard: user.educationBoard,
      graduationYear: user.graduationYear,
      academicPercentage: user.academicPercentage,
      academicGpa: user.academicGpa,
      firstChoiceCountry: user.firstChoiceCountry,
      secondChoiceCountry: user.secondChoiceCountry,
      thirdChoiceCountry: user.thirdChoiceCountry,
      preferredCourse: user.preferredCourse,
      secondPreferredCourse: user.secondPreferredCourse,
      preferredStudyLevel: user.preferredStudyLevel,
      preferredIntake: user.preferredIntake,
      estimatedBudget: user.estimatedBudget,
      budgetCurrency: user.budgetCurrency,
      accountStatus: user.accountStatus,
      isActivated: user.isActivated,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
    return data;
  }
  static collection(users: UserColumn[]) {
    return users.map(this.toJson);
  }
}

export default Resource;
