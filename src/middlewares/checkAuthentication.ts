import logger from "@/config/logger";
import UserService from "@/modules/user/service";
import Token from "../utils/token";
const checkSpecificRole = async (user: any, allowTo: string[]) => {
  if (user.role === "admin") {
    logger.info("User is admin ")
    return user;
  }

  if (!allowTo.includes(user?.role)) {
    //Or Admin bypass
    logger.error("User didnt have required role needed to hit the api ")
    throw new Error("Unauthorized");
  }
  return user;
};
const checkAuthentication = async (request: any, allowTo: string[], silent = false) => {
  try {
    const token = request.headers["authorization"];

    if (!token) {
      throw new Error("UNAUTHORIZED");
    }

    const tokenWithoutBearer = token.startsWith("Bearer")
      ? token.replace(/^Bearer\s+/i, "")
      : token;

    const decoded = await Token.verify(tokenWithoutBearer);

    if (!decoded) {
      throw new Error("UNAUTHORIZED");
    }


    let user = decoded;
    if (decoded.role === "user") {
      const userdb = await UserService.find({ id: decoded.id });
      user = {
        ...decoded,
        familyId: userdb?.familyId
      };
    }

    if (Array.isArray(allowTo) && allowTo.length) {
      await checkSpecificRole(user, allowTo); // For the authorization
    }

    request.user = user;
    logger.info("Authenticated user:");
    return;
  } catch (err: any) {
    // For optional-auth (guest) callers the missing/invalid token is an expected
    // condition, not an error worth logging. Strict-auth callers still log it.
    if (!silent) {
      logger.error(err);
    }
    throw new Error(err.message || "Unauthorized");
  }
};
export default checkAuthentication;
