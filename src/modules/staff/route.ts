import Controller from "./controller";

const routes = [
  {
    method: "post",
    controller: Controller.login,
    path: "staff/login",
  },
  {
    method: "get",
    controller: Controller.get,
    path: "staff",
    authorization: true,
    authCheckType: ["admin"],
  },
  {
    method: "get",
    controller: Controller.profile,
    path: "staff/me",
    authorization: true,
    authCheckType: ["staff"],
  },
  {
    method: "patch",
    controller: Controller.updateProfile,
    path: "staff/me",
    authorization: true,
    authCheckType: ["staff"],
  },
  {
    method: "post",
    controller: Controller.create,
    path: "staff",
    authorization: true,
    authCheckType: ["admin"],
  },
  {
    method: "get",
    controller: Controller.getById,
    path: "staff/:id",
    authorization: true,
    authCheckType: ["admin", "staff"],
  },
  {
    method: "patch",
    controller: Controller.update,
    path: "staff/:id",
    authorization: true,
    authCheckType: ["admin", "staff"],
  },
  {
    method: "delete",
    controller: Controller.remove,
    path: "staff/:id",
    authorization: true,
    authCheckType: ["admin", "staff"],
  },
];

export default routes;
