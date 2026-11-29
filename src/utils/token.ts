import jwt from "jsonwebtoken";
import env from "../config/env";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import logger from "@/config/logger";
const sign = async (params: any, expiresIn: string) => {
  const secret: string = env.JWT_SECRET;
  const token = jwt.sign(params, secret, {
    expiresIn: expiresIn as any,
  });
  return token;
};
const hashPassword = async (token: any) => {
  const hashedPassword = bcrypt.hashSync(token, 10);
  return hashedPassword;
};
const verify = async (token: any) => {
  const secret = env.JWT_SECRET || "";
  const splitToken: any = token.split(" ").pop();
  logger.info("Verifying the new user ")
  try {
    const decoded: any = jwt.verify(splitToken, secret);
    logger.info("Success in the decoding of token");
    if (decoded?.id || decoded?.invitationId) {
      return decoded;
    }
    return null;
  } catch (err: any) {
    logger.error("the error is ", err);
    return null;
  }
};

const generateTemp = async (obj: any, minutes = 10) => {
  obj.expiredAt = new Date();
  obj.expiredAt.setMinutes(obj.expiredAt.getMinutes() + minutes);
  const jsonStringify = JSON.stringify(obj);
  const encodeData = Buffer.from(jsonStringify).toString("base64");
  const signature = crypto
    .createHmac("sha256", env.JWT_SECRET)
    .update(encodeData)
    .digest("hex");
  return `${encodeData}.${signature}`;
};
const tempPasswordGenerator = (length = 8) => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};

const reverseTemp = async (token: string) => {
  try {
    const currentDate = new Date();
    const split = token.split(".");
    if (split.length !== 2) {
      return false;
    }
    const [encodedData, signature] = split;

    const calculatedSignature = crypto
      .createHmac("sha256", `${env.JWT_SECRET}`)
      .update(encodedData ?? "")
      .digest("hex");
    if (signature !== calculatedSignature) {
      return false;
    }
    const decoded = Buffer.from(encodedData ?? "", "base64").toString("utf-8");
    const obj = JSON.parse(decoded);
    if (obj.expiredAt < currentDate) {
      return false;
    }
    return obj;
  } catch (err) {
    logger.error("Error in the reverse temp function ")
    throw new Error("Invalid Token");
  }
};
export default {
  sign,
  verify,
  hashPassword,
  generateTemp,
  reverseTemp,
  tempPasswordGenerator,
};
