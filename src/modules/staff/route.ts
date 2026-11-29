import Controller from "./controller";

const routes = [
  {
    method: "post",
    controller: Controller.login,
    path: "staff/login",
  },
  {
    method: "get",
    controller: Controller.getOwnProfile,
    path: "staff/me",
    authorization: true,
    authCheckType: ["staff"],
  },
  {
    method: "patch",
    controller: Controller.updateOwnProfile,
    path: "staff/me",
    authorization: true,
    authCheckType: ["staff"],
  },
  {
    method: "patch",
    controller: Controller.changeOwnPassword,
    path: "staff/me/password",
    authorization: true,
    authCheckType: ["staff"],
  },
  {
    method: "get",
    controller: Controller.get,
    path: "staff",
    authorization: true,
    authCheckType: ["admin"],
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
    authCheckType: ["admin"],
  },
  {
    method: "patch",
    controller: Controller.update,
    path: "staff/:id",
    authorization: true,
    authCheckType: ["admin"],
  },
  {
    method: "delete",
    controller: Controller.remove,
    path: "staff/:id",
    authorization: true,
    authCheckType: ["admin"],
  },
];

export default routes;
