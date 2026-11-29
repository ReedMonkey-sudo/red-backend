// middlewares/normalizeRequestBody.ts
import { IAuthRequest } from "@/routes";
import { Request, Response, NextFunction } from "express";

const normalizeBooleans = (value: unknown): unknown => {
  if (value === "true") return true;
  if (value === "false") return false;
  if (Array.isArray(value)) return value.map(normalizeBooleans);
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      result[key] = normalizeBooleans(val);
    }
    return result;
  }
  return value;
};

export const normalizeRequestBody =
    (jsonField = "data") =>
        (req: IAuthRequest, res: Response, next: NextFunction) => {
            const raw = req.body?.[jsonField];
            console.log('This is the raw' , req.body) ; 

            if (typeof raw === "string") {
                // JSON-packed approach — data field भेटियो भने parse गर्ने
                try {
                    const parsed = JSON.parse(raw);
                    const { [jsonField]: _drop, ...rest } = req.body;
                    req.body = { ...parsed, ...rest };
                } catch {
                    return res.status(400).json({ message: `Invalid JSON in '${jsonField}' field` });
                }
            } else {
                 req.body = normalizeBooleans(req.body) as typeof req.body;
            }

            next();
        };