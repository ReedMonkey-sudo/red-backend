import type { Request } from "express";
import type { IAuthRequest } from "@/routes/index";
import { throwErrorOnValidation } from "@/utils/error";
import Service from "./service";

const getId = (value: string): number => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throwErrorOnValidation("A valid staff ID is required");
  }
  return id;
};

const get = async (req: IAuthRequest) => Service.list(req.query);

const getById = async (req: IAuthRequest) =>
  Service.getById(getId(req.params.id));

const profile = async (req: IAuthRequest) => {
  const { user } = req;
  const data = await Service.getById(user.id);
  return data;
};

const create = async (req: IAuthRequest) => Service.create(req.body);

const update = async (req: IAuthRequest) =>
  Service.update(getId(req.params.id), req.body);

const updateProfile = async (req: IAuthRequest) => {
  const { user } = req;
  const data = await Service.update(user.id, req.body);
  return data;
};

const remove = async (req: IAuthRequest) =>
  Service.remove(getId(req.params.id));

const login = async (req: Request) => Service.login(req.body);

export default {
  get,
  getById,
  profile,
  create,
  update,
  updateProfile,
  remove,
  login,
};
