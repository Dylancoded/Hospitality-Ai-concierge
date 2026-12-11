import { HttpsError } from "firebase-functions/v2/https";
import { ZodError, type ZodType } from "zod";

export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  try {
    return schema.parse(value);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new HttpsError("invalid-argument", "The request data is invalid.", {
        issues: error.issues.map(issue => ({ path: issue.path.join("."), message: issue.message })),
      });
    }
    throw error;
  }
}

export function asHttpsError(error: unknown): HttpsError {
  if (error instanceof HttpsError) return error;
  console.error("[BTD Functions] Unhandled error", error);
  return new HttpsError("internal", "The request could not be completed.");
}
