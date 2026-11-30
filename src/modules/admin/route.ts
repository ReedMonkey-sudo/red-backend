import Controller from "./controller.js";
const routes = [
	{
		method: "get",
		controller: Controller.get,
		path: "admin",
		authorization: true,
		authCheckType: ["admin"],
	},
	{
		method: "post",
		controller: Controller.create,
		path: "admin",
		authorization: true,
		authCheckType: ["admin"],
	},

	{
		method: "post",
		controller: Controller.login,
		path: "admin/login",
	},
];
export default routes;
