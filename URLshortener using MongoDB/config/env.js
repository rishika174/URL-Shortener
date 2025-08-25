import "dotenv/config";   // ✅ Load .env variables
import { z } from "zod";

export const env = z
  .object({
    PORT: z.coerce.number().default(3000),
    MONGODB_URI: z.string().min(1, "Please set MONGODB_URI in your .env file"),
    MONGODB_DATABASE_NAME: z.string().min(1, "Please set MONGODB_DATABASE_NAME in your .env file"),
  })
  .parse(process.env);
