import "server-only";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { z } from "zod";
import { imageUrlRule, nameRule, passwordRule, phoneRule } from "./account-rules";
import { client, db } from "./db";

// Use the address alone, without a trailing slash, so it matches the server's CLIENT_URL.
const siteUrl = new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000").origin;

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

// Better Auth checks the password's length, but not its letters.
const signUpRules = z.object({
  name: nameRule,
  password: passwordRule,
  image: imageUrlRule.optional(),
});

const profileRules = z.object({
  name: nameRule.optional(),
  image: imageUrlRule.nullish(),
  phone: phoneRule.or(z.literal("")).nullish(),
});

const formRules: Record<string, z.ZodObject | undefined> = {
  "/sign-up/email": signUpRules,
  "/update-user": profileRules,
};

export const auth = betterAuth({
  appName: "SalonBook",
  baseURL: siteUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),

  user: {
    modelName: "users",
    additionalFields: {
      // input: false means nobody can set these through sign-up or a profile update.
      role: { type: "string", defaultValue: "customer", input: false },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
      phone: { type: "string", required: false },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  // The button shows a clear message until both keys are set.
  socialProviders:
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: GOOGLE_CLIENT_ID,
            clientSecret: GOOGLE_CLIENT_SECRET,
            prompt: "select_account",
          },
        }
      : {},

  // The cookie cache stays off, so blocking someone takes effect at once.
  session: { cookieCache: { enabled: false } },

  // Count attempts in the database, because memory isn't shared between Vercel's servers.
  rateLimit: {
    storage: "database",
    customRules: {
      "/sign-in/*": { window: 60, max: 10 },
      "/sign-up/*": { window: 60, max: 5 },
      // Read on every page, and harmless to repeat.
      "/get-session": false,
      "/jwks": false,
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const rules = formRules[ctx.path];
      if (rules) return { context: { body: { ...ctx.body, ...check(rules, ctx.body) } } };
    }),
  },

  databaseHooks: {
    session: {
      create: {
        // Covers email and Google, so a blocked account can't sign in either way.
        async before(session, ctx) {
          const user = await ctx?.context.internalAdapter.findUserById(session.userId);
          if (user && "isBlocked" in user && user.isBlocked) {
            throw new APIError("FORBIDDEN", {
              code: "ACCOUNT_BLOCKED",
              message: "Your account is blocked. Contact the salon if you think this is a mistake.",
            });
          }
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: siteUrl,
        audience: siteUrl,
        expirationTime: "15m",
        // Carry only the user ID. By default the whole user record goes in.
        definePayload: () => ({}),
      },
      // The website asks for a token when it needs one, so don't add it to every response.
      disableSettingJwtHeader: true,
    }),
    // Keep this last.
    nextCookies(),
  ],
});

/**
 * Returns the tidied values, without spaces around them. If something is wrong,
 * it refuses the request with the first problem, in the same words as the form.
 */
function check(rules: z.ZodObject, body: unknown) {
  const result = rules.safeParse(body);
  if (result.success) return result.data;
  throw new APIError("BAD_REQUEST", {
    code: "INVALID_FIELD",
    message: result.error.issues[0]?.message ?? "Check the form and try again.",
  });
}
