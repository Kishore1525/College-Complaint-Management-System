import { z } from "zod";

// ✔ Allow these domains:
const validCollegeEmail = (email: string) => {
  return (
    email.endsWith("@psnacet.edu.in") ||
    email.endsWith("@mycollege.edu") ||
    email === "admin@psnacet.edu.in" // allow admin login
  );
};

// -------------------------------
// Request OTP (Signup)
// -------------------------------
export const signupRequestOtpSchema = z.object({
  email: z
    .string()
    .email("Invalid email")
    .refine(validCollegeEmail, {
      message: "Email must be a valid college email",
    }),
});

// -------------------------------
// Verify OTP + Create Account
// -------------------------------
export const signupVerifySchema = z.object({
  email: z
    .string()
    .email("Invalid email")
    .refine(validCollegeEmail, {
      message: "Email must be a valid college email",
    }),

  otp: z.string().min(4).max(6),
  name: z.string().min(3),
  password: z.string().min(6),
});

// -------------------------------
// Login Schema
// -------------------------------
export const loginSchema = z.object({
  email: z.string(),
  password: z.string()
});


// -------------------------------
// Forgot Password - Request OTP
// -------------------------------
export const forgotPasswordOtpSchema = z.object({
  email: z.string().email("Invalid email"),
});

// -------------------------------
// Reset Password
// -------------------------------
export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email"),
  otp: z.string().min(4).max(6),
  newPassword: z.string().min(6),
});

// -------------------------------
// Refresh Token Schema
// -------------------------------
export const refreshSchema = z.object({
  refresh: z.string(),
});
