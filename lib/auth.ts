import { betterAuth } from 'better-auth'
import { APIError } from 'better-auth/api'
import { pool } from '@/lib/db'

// Every public domain assigned to the production deployment must be trusted,
// otherwise Better Auth rejects sign-in requests from it with "Invalid origin".
const PRODUCTION_DOMAINS = [
  'aplikar-moda-demo.vercel.app',
  'execute-and-review-file.vercel.app',
]

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  databaseHooks: {
    user: {
      create: {
        // The store has a single owner account: only the first sign-up is allowed.
        before: async (newUser) => {
          const { rows } = await pool.query<{ count: string }>(
            'SELECT count(*)::text AS count FROM "user"',
          )
          if (Number(rows[0]?.count ?? 0) > 0) {
            throw new APIError('FORBIDDEN', {
              message: 'El registro está cerrado.',
            })
          }
          return { data: newUser }
        },
      },
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          'https://*.v0.build',
          'https://*.vusercontent.net',
          'https://*.v0.app',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          ...(process.env.VERCEL_URL
            ? [`https://${process.env.VERCEL_URL}`]
            : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
          ...PRODUCTION_DOMAINS.map((domain) => `https://${domain}`),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})

export async function hasAdminAccount() {
  const { rows } = await pool.query<{ count: string }>(
    'SELECT count(*)::text AS count FROM "user"',
  )
  return Number(rows[0]?.count ?? 0) > 0
}
