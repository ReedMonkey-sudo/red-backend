import type { IAuthRequest } from "@/routes/index";
import Service from "./service";
import logger from "@/config/logger";
import {
  buildUserPhotoPath,
} from "@/utils/cloudinary";
import { processAndUploadToCloudinary } from "@/utils/processAndUploadToCloudinary";
import { normalizePhone } from "@/utils/helper";

const get = async (req: IAuthRequest) => {
  try {
    if (!!req?.query?.phone) {
      req.query.phone = normalizePhone(req.query.phone) ?? req.query.phone;
    }
    const data = await Service.list(req?.query);
    return data;
  } catch (err: any) {
    throw err;
  }
};

const profile = async (req: IAuthRequest) => {
  try {
    const { user } = req;
    const data = await Service.find({ id: user.id });
    return data;
  } catch (err) {
    throw err;
  }
};

const findUserByPhone = async (req: IAuthRequest) => {
  try {
    const phone = normalizePhone(req.query.phone) ?? req.query.phone;
    const userDetail = await Service.find({
      phone
    })

    return userDetail;
  }
  catch (err) {
    throw err;
  }
}
const resetPassword = async (req: IAuthRequest) => {
  try {
    const { userId, newPassword } = req.body
    const updatedUser = Service.resetPassword({ newPassword: newPassword }, userId)
    return updatedUser;
  }
  catch (err) {
    throw err;
  }
}

const create = async (req: IAuthRequest) => {
  try {
    const { body } = req;
    body.isActivated = true;
    const data = await Service.create(body);
    return data;
  } catch (err: any) {
    throw err;
  }
};
const login = async (req: Request) => {
  try {
    const { body }: any = req;
    const data = await Service.login(body);
    return data;
  } catch (err: any) {
    throw err;
  }
};

const changePassword = async (req: IAuthRequest) => {
  try {
    const { user, body } = req;
    const data = await Service.changePassword(body, user?.id); // Update this in the token while in the middleware
    return data;
  } catch (err: any) {
    throw err;
  }
};

const updateProfile = async (req: IAuthRequest) => {
  try {
    const { user, body } = req;

    const fileFields = req.files as
      | {
        [fieldname: string]: {
          buffer: Buffer;
          mimetype: string;
          size: number;
        }[];
      }
      | undefined;

    const MAX_USER_PHOTO_SIZE = 5 * 1024 * 1024; // 5 MB

    if (fileFields?.photo?.[0]) {
      const file = fileFields.photo[0];
      if (file.size > MAX_USER_PHOTO_SIZE) {
        throw new Error("Profile photo must be smaller than 5 MB");
      }
      const { folder, publicId } = buildUserPhotoPath(
        user!.id,
        "photo",
        Date.now(),
      );
      const result = await processAndUploadToCloudinary({
        buffer: file.buffer,
        mimetype: file.mimetype,
        folder,
        publicId,
      });
      body.photo = result.url;
    }

    if (fileFields?.legalPhoto?.[0]) {
      const file = fileFields.legalPhoto[0];
      if (file.size > MAX_USER_PHOTO_SIZE) {
        throw new Error("Legal photo must be smaller than 5 MB");
      }
      const { folder, publicId } = buildUserPhotoPath(
        user!.id,
        "legal",
        Date.now(),
      );
      const result = await processAndUploadToCloudinary({
        buffer: file.buffer,
        mimetype: file.mimetype,
        folder,
        publicId,
      });
      body.legalPhoto = result.url;
    }
    const data = await Service.updateProfile(body, user?.id);
    return data;
  } catch (err: any) {
    throw err;
  }
};

const deleteModule = async (req: Request) => {
  try {
    logger.info("This is the deletemodule");
    logger.info("Deleting module %s", req);
  } catch (err) {
    throw "Validation error ";
  }
};
const tokenRegistration = async (req: IAuthRequest) => {
  try {
    const userId = req.user.id;
    const tokenregistration = await Service.userTokenregistration(req.body, userId);
    return tokenregistration;


  } catch (err) {
    throw err;
  }
}

export const resetForgetPasswordGenerateToken = async (req: Request) => {
  try {
    const { email }: any = req.body;
    const data = await Service.resetForgetPasswordGenerateToken({ email });
    return data;
  } catch (err) {
    throw err;
  }
};

export const resetForgetPasswordVerifyToken = async (req: Request) => {
  try {
    const { token }: any = req.body;
    const data = await Service.resetForgetPasswordVerifyToken({ token });
    return data;
  } catch (err) {
    throw err;
  }
};

export const resetForgetPasswordChange = async (req: Request) => {
  try {
    const { token, newPassword }: any = req.body;
    const data = await Service.resetForgetPasswordChange({ token, newPassword });
    return data;
  } catch (err) {
    throw err;
  }
};

export default {
  tokenRegistration,
  login,
  create,
  get,
  changePassword,
  updateProfile,
  profile,
  deleteModule,
  resetPassword,
  findUserByPhone,
  resetForgetPasswordVerifyToken,
  resetForgetPasswordChange
};
