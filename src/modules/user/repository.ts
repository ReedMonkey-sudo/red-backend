import users from "./schema";
const selectQuery = {
  id: users.id,
  username: users.username,
  deviceToken: users.deviceToken,
  phone: users.phone,
  email: users.email,
  accountStatus: users.accountStatus,
  dob: users.dob,
  facebookUrl: users.facebookUrl,
  instagramUrl: users.instagramUrl,
  twitterUrl: users.twitterUrl,
  tiktokUrl: users.tiktokUrl,
  linkedinUrl: users.linkedinUrl,
  photo: users.photo,
  location: users.location,
  country: users.country,
  city: users.city,
  address: users.address,
  isActivated: users.isActivated,
  zip: users.zip,
  familyId: users.familyId,
  relation: users.relation,
  foodPreference: users.foodPreference,
  legalPhoto: users.legalPhoto,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

const authSelectQuery = {
  ...selectQuery,
  password: users.password,
};

export default {
  authSelectQuery,
  selectQuery,
};
