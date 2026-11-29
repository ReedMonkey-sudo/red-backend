import checkAuthentication from "../middlewares/checkAuthentication";
import routeLoader from "./plugin";

type MulterFile = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
};

export interface IAuthRequest extends Request {
  query: any;
  params: any;
  body: any;
  file?: MulterFile;
  files?: {
    [fieldname: string]: MulterFile[];
  } | MulterFile[];
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    familyId?: number | null;
  };
}
let routes: any[] = [];
export interface IRoute {
  method: "get" | "post" | "put" | "delete" | "patch";
  path: string;
  controller: (req: IAuthRequest) => Promise<any>;
  authorization?: boolean;
  optionalAuth?: boolean;
  authCheckType?: string[];
  validation?: any;
}
//const routeHandlerCache = new Map();
const createRouteHandler = (controller: Function, path: string) => {

  const handler = async (req: any, res: any, next: any) => {
    try {
      const startTime = Date.now();
      const data = await controller(req);
      const duration = Date.now() - startTime;
      if (duration > 1000) {
        console.warn(`Slow API call: /api/${path} took ${duration}ms`);
      }
      res.json({
        data,
        message: "SUCCESS",
      });
    } catch (err: any) {
      console.error(err);
      next(err);
    }
  };

  // routeHandlerCache.set(cacheKey, handler);
  return handler;
};
const routesInit = async (app: any) => {
  try {
    routes = await routeLoader.loadAllRoutes();
    for (const route of routes) {
      const {
        method,
        path,
        controller,
        authorization,
        optionalAuth,
        authCheckType,
        validation,
      } = route as IRoute | any;
      const routeHandler = createRouteHandler(controller, path);

      let middlewares = [];

      if (authorization) {
        middlewares.push((req: any, _: any, next: any) => {
          // For optional-auth routes we skip role enforcement (allowTo = []) and
          // silence the internal "UNAUTHORIZED" log so that guests don't spam the
          // console; a missing/invalid token is swallowed and the caller continues
          // as a guest to receive a "general view" from the controller.
          checkAuthentication(req, optionalAuth ? [] : (authCheckType || []), !!optionalAuth)
            .then(() => next())
            .catch((err: any) => {
              if (optionalAuth) {
                req.user = null;
                return next();
              }
              next(err);
            });
        });
      }
      // For the multi validation in the single route ( File Uploading issue ko lagi )
      if (validation) {
        if (Array.isArray(validation)) {
          middlewares.push(...validation);
        } else {
          middlewares.push(validation);
        }
      }

      middlewares.push(routeHandler);

      app[method](`/api/${path}`, ...middlewares);
    }
  } catch (error) {
    console.error("❌ Failed to initialize routes:", error);
    throw error;
  }
};
export default routesInit;
