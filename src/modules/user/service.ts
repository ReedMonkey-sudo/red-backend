import {
  changePasswordValidationSchema,
  loginValidationSchema,
  updateProfileValidationSchema,
  validationSchema,
  type createUserType,
  type loginType,
  type updateProfileType,
} from "./validators";
import crypto from "crypto";
import { role } from "@/constant";
import z from "zod";
import logger from "@/config/logger";
import Model from "./model";
import type { UserColumn } from "./resource";
import { throwErrorOnValidation, throwNotFoundError } from "@/utils/error";
import { comparePassword, hashPassword } from "@/utils/hashPassword";
import Resource from "./resource";
import Token from "@/utils/token";
import redisService from "@/config/redis";
import { sendMailProducer } from "@/config/bullProducers";

const list = async (params: any) => {
  try {
    const data = await Model.findAllAndCount(params);
    return data;
  } catch (err: any) {
    throw err;
  }
};

const create = async (input: createUserType) => {
  try {
    const { error, success } = await z.safeParseAsync(validationSchema, input);
    if (!success) {
      throwErrorOnValidation(error);
    }
    const { email, password, phone } = input;
    const [duplicatePhone, duplicateEmail] = await Promise.all([
      phone ? Model.find({ phone }) : null,
      email ? Model.find({ email }) : null,
    ]);

    if (duplicatePhone && duplicateEmail) {
      return throwErrorOnValidation(
        "User with this email and phone number already exists",
      );
    }
    if (duplicateEmail) {
      return throwErrorOnValidation(
        "User with this email already exists",
      );
    }
    if (duplicatePhone) {
      return throwErrorOnValidation(
        "User with this phone number already exists",
      );
    }
    const hashedPw = await hashPassword(password ?? `${Date.now()}`);
    const user = await Model.create(input, hashedPw);
    if (!user) {
      throw Error("Failed to create user");
    }
    const tokenPayload = {
      id: user!.id,
      email: user!.email,
      role: role.user,
      familyId: user.familyId == 0 ? undefined : user.familyId,
    };
    const token = await Token.sign(tokenPayload, "30d");
    const jsonData = Resource.toJson(user as any);
    //include the token in the responce whi!evele making the user in the system
    return {
      ...jsonData,
      token,
    };
  } catch (err: any) {
    throw err;
  }
};

const login = async (input: loginType) => {
  try {
    const result = loginValidationSchema.safeParse(input);

    if (!result.success) {
      throwErrorOnValidation(result.error);
    }
    const user = await Model.find(
      { phone: input.phone },
      { includePassword: true },
    );
    if (!user || !user.id) {
      throwErrorOnValidation("Invalid credentials");
    }

    const isPasswordValid = await comparePassword(
      input.password,
      user!.password as string,
    );
    if (!isPasswordValid) {
      throwErrorOnValidation("Invalid credentials");
    }
    const tokenPayload = {
      id: user!.id,
      role: role.user,
      email: user!.email,
      familyId: user?.familyId == 0 ? undefined : user?.familyId,
    };
    const token = await Token.sign(tokenPayload, "30d");

    return { token, user: Resource.toJson(user as any) };
  } catch (error) {
    throw error;
  }
};

const find = async (data: Partial<UserColumn>) => {
  try {
    console.log(data);
    if (!!data.email) {
      const user = await Model.find({ email: data.email });

      if (!user || user == null) {
        return throwNotFoundError("User with the email was not found ");
      }
      return Resource.toJson(user as any);
    }
    if (!!data.phone) {
      const user = await Model.find({ phone: data.phone });

      if (!user || user == null) {
        return throwNotFoundError("User with the phone was not found ");
      }
      return Resource.toJson(user as any);
    }
    if (!!data.id) {
      const user = await Model.find({ id: data.id });

      if (!user || user == null) {
        throwNotFoundError("User with the id was not found");
      }
      return Resource.toJson(user as any);
    }
  } catch (error) {
    throw error;
  }
};

const changePassword = async (
  input: { currentPassword: string; newPassword: string },
  id: number,
) => {
  try {
    const result = changePasswordValidationSchema.safeParse(input);
    if (!result.success) {
      throwErrorOnValidation(result.error);
    }
    const { currentPassword, newPassword } = input;

    const user = await Model.find({ id }, { includePassword: true });
    if (!user) {
      throwNotFoundError("User");
    }
    const isCurrentPasswordValid = await comparePassword(
      currentPassword,
      user!.password as string,
    );
    if (!isCurrentPasswordValid) {
      throwErrorOnValidation("Current password is incorrect");
    }
    const hashedNewPassword = await hashPassword(newPassword);
    const updatePassword = await Model.update(
      { password: hashedNewPassword },
      id,
    );
    return Resource.toJson(updatePassword);
  } catch (error) {
    throw error;
  }
};
const resetPassword = async (
  input: { newPassword: string },
  userId: number,
) => {
  try {
    const user = await Model.update(
      {
        password: await hashPassword(input.newPassword),
        isActivated: true,
      },
      userId,
    );
    const tokenPayload = {
      id: user!.id,
      role: role.user,
      email: user!.email,
      familyId: user?.familyId == 0 ? undefined : user?.familyId,
    };
    const token = await Token.sign(tokenPayload, "30d");
    console.log("the user with the information was", user);
    return { token, user: Resource.toJson(user as any) };
  } catch (err) {
    throw err;
  }
};

const updateProfile = async (input: updateProfileType, id: number) => {
  try {
    const result = updateProfileValidationSchema.safeParse(input);
    if (!result.success) {
      throwErrorOnValidation(result.error);
      return;
    }
    const updateData = result.data;

    const user = await Model.find({ id });
    if (!user) {
      throwNotFoundError("User");
    }

    const [duplicatePhone, duplicateEmail] = await Promise.all([
      updateData.phone ? Model.find({ phone: updateData.phone }) : null,
      updateData.email ? Model.find({ email: updateData.email }) : null,
    ]);

    const isPhoneDuplicate = duplicatePhone && duplicatePhone.id !== id;
    const isEmailDuplicate = duplicateEmail && duplicateEmail.id !== id;

    if (isPhoneDuplicate && isEmailDuplicate) {
      throwErrorOnValidation("User with this email and phone number already exists");
    }
    if (isEmailDuplicate) {
      throwErrorOnValidation("User with this email already exists");
    }
    if (isPhoneDuplicate) {
      throwErrorOnValidation("User with this phone number already exists");
    }

    const updatedUser = await Model.update(updateData as any, id);
    if (!updatedUser) {
      throwNotFoundError("User");
    }

    return Resource.toJson(updatedUser as any);
  } catch (error) {
    //Check if the error is due to the conflicting error if ys-> validation errpo
    throw error;
  }
};

const remove = async (id: number) => {
  try {
    // Check if admin exists
    const admin = await Model.find({ id });

    if (!admin) {
      throwNotFoundError("Admin");
    }

    // Delete user
    await Model.destroy(id);

    logger.info(`User ${id} deleted successfully`);
    return { message: "User deleted successfully" };
  } catch (error) {
    throw error;
  }
};
const update = async (params: Partial<UserColumn>, userId: number) => {
  try {
    const updated_data = await Model.update(params, userId);
    return updated_data;
  } catch (err) {
    throw err;
  }
};
const UserGeneratorWithPhoneOrEmail = async ({
  fullName,
  email,
  phone,
  relation,
}: {
  fullName: string;
  email: string | undefined;
  phone: string;
  relation: string;
}) => {
  const randomPassword = crypto.randomBytes(8).toString("hex");
  const placeholderEmail =
    email ||
    `guest_${Date.now()}_${Math.floor(Math.random() * 1000)}@khumbaya.com`;
  const placeholderPhone = phone || `+977${Date.now()}`;

  const user = await create({
    dob: new Date(),
    username: fullName,
    email: placeholderEmail,
    password: randomPassword,
    relation: relation,
    phone: placeholderPhone,
  });
  if (!user || user.id == undefined)
    throw new Error("Error while making the user ");
  return user;
};
const createPlanningMemberUser = async ({
  userName,
  phoneNumber,
}: {
  userName: string;
  phoneNumber?: string;
}) => {
  const randomPassword = crypto.randomBytes(8).toString("hex");
  const randomNum = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const placeholderEmail = `planning_${randomNum}@khumbaya.com`;
  const placeholderPhone = phoneNumber || `+977${Date.now()}`;

  const user = await create({
    dob: new Date(),
    username: userName,
    email: placeholderEmail,
    password: randomPassword,
    relation: "Planning Committee",
    phone: placeholderPhone,
  });
  if (!user || user.id == undefined)
    throw new Error("Error while making the user ");
  return user;
};
const findByPhone = async (phone: string) => {
  try {
    const user = await Model.find({ phone });
    if (!user) return null;
    return Resource.toJson(user as any);
  } catch (err) {
    return null;
  }
};
const userTokenregistration = async ({
  deviceToken
}: any, userId: number) => {
  try {
    const userValue = await Model.update({
      deviceToken: deviceToken
    }, userId); return userValue;
  } catch (err) {
    throw err;

  }

}
const resetForgetPasswordGenerateToken = async ({ email }: { email: string }) => {
  try {
    if (!email) {
      throwErrorOnValidation("Email is required");
    }
    const user = await Model.find({ email });
    if (!user || !user.id) {
      throwNotFoundError("User with the email was not found");
    }
    const code = String(crypto.randomInt(1000, 10000));
    await redisService.set(
      `forgot-password-code:${code}`,
      { userId: user!.id, email: user!.email },
      600
    );
    console.log('Send the redis set ', await redisService.get(`forgot-password-code:${code}`));
    await sendMailProducer({
      to: user!.email!,
      subject: "Password Reset Code",
      html: `
        <div style="background-color:#FFF1F1;padding:40px 20px;font-family:Arial,Helvetica,sans-serif;">
          <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:12px;padding:36px;box-shadow:0 2px 12px rgba(255,87,87,0.12);">
            <h1 style="margin:0 0 4px;color:#FF5757;font-size:28px;">Joyo</h1>
            <p style="margin:0 0 24px;color:#6B7280;font-size:14px;">Event Management</p>
            <p style="color:#111827;font-size:15px;line-height:1.6;margin:0 0 8px;">Hello,</p>
            <p style="color:#4B5563;font-size:15px;line-height:1.6;margin:0 0 24px;">We received a request to reset your password. Use the code below to set a new password. This code expires in <strong>10 minutes</strong>.</p>
            <div style="background:#FFF1F1;border:2px dashed #FF5757;border-radius:8px;padding:16px;text-align:center;margin:0 0 8px;">
              <span style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#E04848;user-select:all;-webkit-user-select:all;">${code}</span>
            </div>
            <p style="color:#6B7280;font-size:12px;margin:0 0 24px;text-align:center;">Tap and hold the code to copy it</p>
            <p style="color:#6B7280;font-size:13px;line-height:1.6;margin:0 0 24px;">If you didn't request this, you can safely ignore this email.</p>
            <p style="color:#9CA3AF;font-size:12px;margin:0;border-top:1px solid #F3F4F6;padding-top:16px;">&copy; ${new Date().getFullYear()} Joyo. All rights reserved.</p>
          </div>
        </div>
      `,
    });
    return { message: "Password reset code sent successfully" };
  } catch (err) {
    throw err;
  }
};

const getForgotPasswordCodeData = async (code: string) => {
  const stored = await redisService.get<{ userId: number; email: string }>(
    `forgot-password-code:${code}`
  );
  if (!stored || !stored.userId) {
    throwErrorOnValidation("Invalid or expired code");
  }
  return stored!;
};

const resetForgetPasswordVerifyToken = async ({
  token,
}: {
  token: string;
}) => {
  try {
    if (!token) {
      throwErrorOnValidation("Token is required");
    }

    const stored = await getForgotPasswordCodeData(token);

    const user = await Model.find({ id: stored.userId });
    if (!user || !user.id) {
      throwNotFoundError("User with the code was not found");
    }

    return { message: "Token verified", email: user!.email };
  } catch (err) {
    throw err;
  }
};

const resetForgetPasswordChange = async ({
  token,
  newPassword,
}: {
  token: string;
  newPassword: string;
}) => {
  try {
    if (!token || !newPassword) {
      throwErrorOnValidation("Token and new password are required");
    }
    if (newPassword.length < 6) {
      throwErrorOnValidation("Password must be at least 6 characters");
    }

    const stored = await getForgotPasswordCodeData(token);

    const user = await Model.find({ id: stored.userId });
    if (!user || !user.id) {
      throwNotFoundError("User with the code was not found");
    }

    const updated = await Model.update(
      {
        password: await hashPassword(newPassword),
        isActivated: true,
      },
      user!.id
    );

    await redisService.del(`forgot-password-code:${token}`);

    const tokenPayload = {
      id: updated.id,
      role: role.user,
      email: updated.email,
      familyId: updated.familyId == 0 ? undefined : updated.familyId,
    };
    const authToken = await Token.sign(tokenPayload, "30d");
    return { token: authToken, user: Resource.toJson(updated as any) };
  } catch (err) {
    throw err;
  }
};

export default {
  list,
  update,
  create,
  UserGeneratorWithPhoneOrEmail,
  createPlanningMemberUser,
  findByPhone,
  login,
  // logout,
  userTokenregistration,
  find,
  changePassword,
  updateProfile,
  remove,
  resetPassword,
  resetForgetPasswordGenerateToken,
  resetForgetPasswordVerifyToken,
  resetForgetPasswordChange,
};
