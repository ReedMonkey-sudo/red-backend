import nodemailer from "nodemailer";
import env from "./env";

const transporter = nodemailer.createTransport(
  env.MAIL_HOST
    ? {
      host: env.MAIL_HOST,
      port: Number(env.MAIL_PORT) || 465,
      secure: Number(env.MAIL_PORT) === 465,
      auth: {
        user: env.MAIL_USER,
        pass: env.MAIL_PASSWORD,
      },
    }
    : {
      service: env.MAIL_SERVICE || "gmail",
      //User and password from the account 
      auth: {
        user: env.MAIL_USER,
        pass: env.MAIL_PASSWORD,
      },
    },
);

export default transporter;
