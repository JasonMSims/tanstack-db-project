import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import * as schema from '@/db/auth-schema'
import { db } from '@/db/connection' // your drizzle instance

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
    usePlural: true,
    // debugLogs: true,
  }),
  emailAndPassword: {
    // Disable signup in production, allow in dev
    disableSignUp: process.env.NODE_ENV === 'production',
    enabled: true,
    minPasswordLength: process.env.NODE_ENV === 'production' ? 8 : 1,
  },
  trustedOrigins: [
    'http://localhost:5173', // Vite dev server
  ],
})
