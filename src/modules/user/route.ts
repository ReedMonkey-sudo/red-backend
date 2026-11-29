import { meta } from "zod";
import Controller, {
  resetForgetPasswordGenerateToken,
  resetForgetPasswordVerifyToken,
  resetForgetPasswordChange,
} from "./controller";
import upload from "@/config/multer";
const routes = [
  {
    method: "get",
    controller: Controller.get,
    path: "user",
  },
  {
    method: "get",
    controller: Controller.findUserByPhone,
    path: "user/phone",
    authorization: true,
    authCheckType: ["user"]
  },
  {
    method: "get",
    controller: Controller.profile,
    path: "user/me",
    authorization: true,
    // authCheckType: ["user"],
  },
  {
    method: "get",
    controller: Controller.findUserByPhone,
    path: "user/find",
  }
  ,
  {
    method: "post",
    controller: Controller.create,
    path: "user",
  },
  {
    method: "post",
    controller: Controller.tokenRegistration,
    path: "user/token-register",
    authorization: true
  },
  {
    method: "post",
    controller: Controller.resetPassword,
    path: "user/resetPassword",
  },
  {
    method: "patch",
    controller: Controller.changePassword,
    path: "user",
    authorization: true,
    authCheckType: ["user"],
  },
  {
    method: "patch",
    controller: Controller.updateProfile,
    path: "user/me",
    authorization: true,
    validation: upload.fields([
      { name: "photo", maxCount: 1 },
      { name: "legalPhoto", maxCount: 1 },
    ]),
  },
  {
    method: "delete",
    controller: Controller.deleteModule,
    path: "user/:id",
    authorization: true,
    authCheckType: ["user"],
  },
  {
    method: "post",
    controller: Controller.login,
    path: "user/login",
  },
  {
    method: "patch",
    controller: resetForgetPasswordGenerateToken,
    path: "user/reset-forget-password",
  },
  {
    method: "patch",
    controller: resetForgetPasswordVerifyToken,
    path: "user/reset-forget-password/verify",
  },
  {
    method: "patch",
    controller: resetForgetPasswordChange,
    path: "user/reset-forget-password/change",
  }
];
export default routes;
