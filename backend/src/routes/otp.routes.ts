import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { OtpCode } from "../models/OtpCode";
import { sendOtpEmail } from "../services/mail";
import { signupRequestOtpSchema, forgotPasswordOtpSchema } from "../validators/auth.schema";

const router = Router();

// Generate random 6-digit OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/*
|--------------------------------------------------------------------------
| SEND OTP FOR SIGNUP
|--------------------------------------------------------------------------
*/
router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { email } = signupRequestOtpSchema.parse(req.body);

    const otp = generateOtp();
    const hash = await bcrypt.hash(otp, 10);

    await OtpCode.deleteMany({ email, purpose: "signup" });

    await OtpCode.create({
      email,
      codeHash: hash,
      purpose: "signup",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
    });

    await sendOtpEmail(email, otp);

    return res.json({ message: "Signup OTP sent" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| SEND OTP FOR FORGOT PASSWORD
|--------------------------------------------------------------------------
*/
router.post("/reset", async (req: Request, res: Response) => {
  try {
    const { email } = forgotPasswordOtpSchema.parse(req.body);

    const otp = generateOtp();
    const hash = await bcrypt.hash(otp, 10);

    await OtpCode.deleteMany({ email, purpose: "reset" });

    await OtpCode.create({
      email,
      codeHash: hash,
      purpose: "reset",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
    });

    await sendOtpEmail(email, otp);

    return res.json({ message: "Reset password OTP sent" });
  } catch (err: any) {
    return res.status(400).json({ message: err.message });
  }
});

export default router;
