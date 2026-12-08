import { neon } from "@neondatabase/serverless";

let cached: ReturnType<typeof neon> | null = null;

export const getSql = () => {
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    throw new Error("Please define the DATABASE_URL environment variable");
  }
  const url = new URL(raw);
  url.searchParams.delete("channel_binding");
  if (!cached) cached = neon(url.toString());
  return cached;
};
