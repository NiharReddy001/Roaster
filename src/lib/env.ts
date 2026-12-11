import { z } from "zod";

const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    schema
  );

const serverEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .trim()
    .refine(
      (val) => /^postgres(ql)?:\/\/.+/.test(val),
      "Must be a valid PostgreSQL connection URL"
    ),
  UPSTASH_REDIS_REST_URL: z.string().url("Must be a valid Upstash Redis REST URL"),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1, "Must be a non-empty token"),
  FIRECRAWL_API_KEY: z.string().min(1, "Must be a non-empty API key"),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1, "Must be a non-empty API key"),
  NEXT_PUBLIC_APP_URL: z.string().url("Must be a valid application URL"),
  AUTH_SECRET: emptyToUndefined(z.string().min(1).optional()),
  AUTH_URL: emptyToUndefined(z.string().url("Must be a valid Auth.js URL").optional()),
  GOOGLE_CLIENT_ID: emptyToUndefined(z.string().min(1).optional()),
  GOOGLE_CLIENT_SECRET: emptyToUndefined(z.string().min(1).optional()),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and returns server environment variables on access.
 * Throws an itemized error listing every missing or malformed variable.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error(
      "Server environment variables cannot be accessed in a browser environment."
    );
  }

  if (cachedEnv !== null) {
    return cachedEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => {
        const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "ENV";
        const reason =
          process.env[key] === undefined || process.env[key] === ""
            ? "Missing required environment variable"
            : issue.message;
        return `  - ${key}: ${reason}`;
      })
      .join("\n");

    throw new Error(`Invalid server environment variables:\n${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export const env: ServerEnv = new Proxy({} as ServerEnv, {
  get(_target, prop) {
    if (typeof prop === "symbol") {
      return undefined;
    }
    const serverEnv = getServerEnv();
    return serverEnv[prop as keyof ServerEnv];
  },
});
