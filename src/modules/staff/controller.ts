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

const create = async (req: IAuthRequest) => Service.create(req.body);

const update = async (req: IAuthRequest) =>
  Service.update(getId(req.params.id), req.body);

const remove = async (req: IAuthRequest) =>
  Service.remove(getId(req.params.id));

const login = async (req: Request) => Service.login(req.body);

const getOwnProfile = async (req: IAuthRequest) => {
  if (req.user.role !== "staff") {
    throwErrorOnValidation("A staff bearer token is required");
  }
  return Service.getOwnProfile(req.user.id);
};

const updateOwnProfile = async (req: IAuthRequest) => {
  if (req.user.role !== "staff") {
    throwErrorOnValidation("A staff bearer token is required");
  }
  return Service.updateOwnProfile(req.user.id, req.body);
};

const changeOwnPassword = async (req: IAuthRequest) => {
  if (req.user.role !== "staff") {
    throwErrorOnValidation("A staff bearer token is required");
  }
  return Service.changeOwnPassword(req.user.id, req.body);
};

export default {
  get,
  getById,
  create,
  update,
  remove,
  login,
  getOwnProfile,
  updateOwnProfile,
  changeOwnPassword,
};
