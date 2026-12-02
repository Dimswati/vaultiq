import { z } from "zod";

export const loanRequestSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters.")
    .max(50, "Username is too long."),

  amount: z
    .string()
    .trim()
    .min(1, "Please enter your requested loan amount.")
    .refine((value) => {
      const amount = Number(value);
      return Number.isFinite(amount) && amount > 0 && amount <= 1_000_000_000;
    }, "Enter a valid loan amount."),

  email: z.string().trim().email("Enter a valid email address."),

  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(25, "Phone number is too long.")
    .regex(/^[+()\d\s.-]+$/, "Enter a valid phone number."),
});

export type LoanRequestFormValues = z.infer<typeof loanRequestSchema>;
