import { HttpsError } from "firebase-functions/v2/https";
import { type ZodType } from "zod";
export declare function parseInput<T>(schema: ZodType<T>, value: unknown): T;
export declare function asHttpsError(error: unknown): HttpsError;
