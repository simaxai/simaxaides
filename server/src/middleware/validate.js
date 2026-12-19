import { AppError } from "./error.js";

/**
 * Zod validation middleware. Replaces `req.body` with the parsed (and
 * stripped-of-unknown-keys) value so handlers only ever see clean data.
 */
export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issue = result.error.issues[0];
      return next(Object.assign(new Error(issue.message), { name: "ZodError", issues: result.error.issues }));
    }
    if (source === "body") req.body = result.data;
    else req[source] = result.data;
    next();
  };
}

export function assert(condition, status, message, code) {
  if (!condition) throw new AppError(status, message, code);
}
