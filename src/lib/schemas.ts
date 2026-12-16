import { z } from "zod";

/** Nigerian numbers (0803…, 234803…, +234803…) or other international numbers. The API normalises to E.164. */
export const phoneSchema = z
  .string()
  .trim()
  .refine((v) => {
    const c = v.replace(/[\s\-().]/g, "");
    return (
      /^0\d{10}$/.test(c) || /^234\d{10}$/.test(c) || /^\+\d{8,15}$/.test(c)
    );
  }, "Enter a valid phone number, e.g. 09073158159");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));
export const optionalEmail = z.union([z.literal(""), emailSchema]);

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  phone: phoneSchema,
  email: optionalEmail,
  categoryId: z.string(),
  message: z.string().trim().min(5, "Please tell us a little more").max(4000),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a number");

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

export const contactStepSchema = z.object({
  contactName: z.string().trim().min(2, "Enter your name"),
  contactPhone: phoneSchema,
  contactEmail: optionalEmail,
  addressLine: z.string().trim(),
  city: z.string().trim(),
  state: z.string().trim(),
  locationNotes: z.string().trim().max(500),
  customerNotes: z.string().trim().max(2000),
});
export type ContactStepInput = z.infer<typeof contactStepSchema>;
