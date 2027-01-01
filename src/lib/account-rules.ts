import { z } from "zod";

/** The forms and the server both use these rules. */

export const passwordRules = [
  { label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { label: "One uppercase letter", test: (value: string) => /\p{Lu}/u.test(value) },
  { label: "One lowercase letter", test: (value: string) => /\p{Ll}/u.test(value) },
];

export const nameRule = z
  .string("Enter your full name.")
  .trim()
  .min(2, "Enter your full name.")
  .max(80, "Use 80 characters or fewer.");

export const emailRule = z
  .string("Enter your email address.")
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a full email address, such as name@example.com."));

export const passwordRule = z
  .string("Enter a password.")
  .max(128, "Use 128 characters or fewer.")
  .refine(
    (value) => passwordRules.every((rule) => rule.test(value)),
    "Use at least 6 characters, with one uppercase and one lowercase letter.",
  );

/** A pasted photo address. It's only shown in the browser. The server never opens it. */
export const imageUrlRule = z
  .string()
  .trim()
  .max(2000, "Use a shorter address.")
  .pipe(
    z.url({
      protocol: /^https$/,
      hostname: z.regexes.domain,
      error: "Enter a full address that starts with https://",
    }),
  );

export const phoneRule = z
  .string()
  .trim()
  .regex(/^\+?[\d\s().-]{7,20}$/, "Enter a phone number, such as +1 555 010 0199.");
