import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  casing: `snake_case`,
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  dialect: `postgresql`,
  out: `./src/db/out`,
  schema: `./src/db/schema.ts`,
})
