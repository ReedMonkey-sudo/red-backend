import { role } from "@/constant";
import { comparePassword, hashPassword } from "@/utils/hashPassword";
import { throwErrorOnValidation, throwNotFoundError } from "@/utils/error";
import Token from "@/utils/token";
import Model from "./model";
import Resource from "./resource";
import {
  createStaffSchema,
  loginStaffSchema,
  updateStaffSchema,
  type CreateStaffInput,
  type LoginStaffInput,
  type UpdateStaffInput,
} from "./validators";

const list = async (params: { page?: string | number; limit?: string | number; search?: string }) =>
  Model.findAllAndCount(params);

const getById = async (id: number) => {
  const staff = await Model.findById(id);
  if (!staff) throwNotFoundError("Staff member");
  return Resource.toJson(staff);
};

const create = async (input: CreateStaffInput) => {
  const result = createStaffSchema.safeParse(input);
  const data = result.success
    ? result.data
    : throwErrorOnValidation(result.error);
  const [duplicateCode, duplicateEmail, duplicatePhone] = await Promise.all([
    Model.findByStaffCode(data.staffCode),
    Model.findByEmail(data.email),
    Model.findByPhone(data.phone),
  ]);
  if (duplicateCode) throwErrorOnValidation("Staff code already exists");
  if (duplicateEmail) throwErrorOnValidation("Staff email already exists");
  if (duplicatePhone) throwErrorOnValidation("Staff phone number already exists");

  const created = await Model.create({
    ...data,
    password: await hashPassword(data.password),
  });
  return Resource.toJson(created);
};

const update = async (id: number, input: UpdateStaffInput) => {
  const result = updateStaffSchema.safeParse(input);
  const data = result.success
    ? result.data
    : throwErrorOnValidation(result.error);

  const current = await Model.findById(id);
  if (!current) throwNotFoundError("Staff member");

  const [duplicateCode, duplicateEmail, duplicatePhone] = await Promise.all([
    data.staffCode && data.staffCode !== current.staffCode
      ? Model.findByStaffCode(data.staffCode)
      : null,
    data.email && data.email !== current.email
      ? Model.findByEmail(data.email)
      : null,
    data.phone && data.phone !== current.phone
      ? Model.findByPhone(data.phone)
      : null,
  ]);
  if (duplicateCode) throwErrorOnValidation("Staff code already exists");
  if (duplicateEmail) throwErrorOnValidation("Staff email already exists");
  if (duplicatePhone) throwErrorOnValidation("Staff phone number already exists");

  const { password, ...updates } = data;
  const updated = await Model.update(
    {
      ...updates,
      ...(password ? { password: await hashPassword(password) } : {}),
    },
    id,
  );
  if (!updated) throwNotFoundError("Staff member");
  return Resource.toJson(updated);
};

const remove = async (id: number) => {
  const deleted = await Model.destroy(id);
  if (!deleted) throwNotFoundError("Staff member");
  return { message: "Staff member deleted successfully" };
};

const login = async (input: LoginStaffInput) => {
  const result = loginStaffSchema.safeParse(input);
  const data = result.success
    ? result.data
    : throwErrorOnValidation(result.error);

  const staff = await Model.findByEmailWithPassword(data.email);
  if (!staff) return throwErrorOnValidation("Invalid credentials");
  if (!staff.accountStatus) return throwErrorOnValidation("Invalid credentials");

  const passwordValid = await comparePassword(
    data.password,
    staff.password,
  );
  if (!passwordValid) throwErrorOnValidation("Invalid credentials");

  const updated = await Model.update({ lastLoginAt: new Date() }, staff.id);
  if (!updated) throwNotFoundError("Staff member");
  const token = await Token.sign(
    {
      id: staff.id,
      email: staff.email,
      role: role.staff,
      staffRole: staff.role,
    },
    "7d",
  );

  return {
    token,
    staff: Resource.toJson(updated),
  };
};

export default {
  list,
  getById,
  create,
  update,
  remove,
  login,
};
