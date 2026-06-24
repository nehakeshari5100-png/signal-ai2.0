import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("TradeGPT"),
  AI_API_KEY: z.string().min(1),
  AI_MODEL: z.string().default("gpt-4o"),
  AI_MAX_TOKENS: z.coerce.number().positive().default(4096),
  AI_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.3),
  COINGECKO_API_KEY: z.string().default(""),
  NEXT_PUBLIC_COINGECKO_API_KEY: z.string().default(""),
});

export function validateEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "❌ Invalid environment variables:",
      parsed.error.flatten().fieldErrors,
    );
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}

export function getEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    if (typeof window === "undefined") {
      throw new Error("Invalid environment variables");
    }
    return {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "",
      NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME ?? "TradeGPT",
      AI_API_KEY: "",
      AI_MODEL: "gpt-4o",
      AI_MAX_TOKENS: 4096,
      AI_TEMPERATURE: 0.3,
      SUPABASE_SERVICE_ROLE_KEY: "",
    };
  }

  return parsed.data;
}
