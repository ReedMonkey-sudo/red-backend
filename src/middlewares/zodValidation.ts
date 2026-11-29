import { ZodObject, ZodRawShape, ZodError } from "zod";
import logger from "@/config/logger";
import { Request, Response, NextFunction } from "express";

export type ZodFlattenedErrors<T = any> = ReturnType<ZodError<T>["flatten"]>;

export const validate =
  (schema: ZodObject<ZodRawShape>) =>
    (req: Request, res: Response, next: NextFunction) => {
      console.log(req.body);
      const result = schema.safeParse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      if (!result.success) {
        logger.debug(`Validation failed for request to ${req.method} ${req.url}: ${JSON.stringify(req.body)}`);
        const error = result.error;

        const errors: ZodFlattenedErrors = error.flatten();
        logger.debug(`${JSON.stringify(errors)}`)

        return res.status(400).json({
          message: "Validation failed",
          errors,
        });
      }

      req.body = (result.data.body ?? req.body) as Request["body"];
      req.query = (result.data.query ?? req.query) as Request["query"];
      req.params = (result.data.params ?? req.params) as Request["params"];

      next();
    };
