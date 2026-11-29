export interface UserColumn {
  id: number;
  username: string;
  dob: string | null | Date | undefined;
  email: string | null;
  city: string | null;
  zip: string | null;
  address: string | null;
  legalPhoto: string | null;
  deviceToken: string | undefined | null;
  photo: string | null;
  familyId: number | null;
  relation: string | null;
  foodPreference: string | null;
  country: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  twitterUrl: string | null;
  tiktokUrl: string | null;
  linkedinUrl: string | null;
  location: string | null;
  phone: string;
  isActivated: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}
class Resource {
  static toJson(user: UserColumn): Partial<UserColumn> {
    const data: Partial<UserColumn> = {
      id: user.id,
      username: user.username,
      phone: user.phone,
      email: user.email,
      location: user.location,
      facebookUrl: user.facebookUrl,
      instagramUrl: user.instagramUrl,
      twitterUrl: user.twitterUrl,
      tiktokUrl: user.tiktokUrl,
      linkedinUrl: user.linkedinUrl,
      photo: user.photo,
      isActivated: user.isActivated,
      deviceToken: user.deviceToken,
      country: user.country,
      city: user.city,
      address: user.address,
      zip: user.zip,
      familyId: user.familyId,
      relation: user.relation,
      foodPreference: user.foodPreference,
      legalPhoto: user.legalPhoto,
      dob: user.dob,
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
