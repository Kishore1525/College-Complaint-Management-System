import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { OtpCode } from "../models/OtpCode";
import { auth, AuthRequest } from "../middleware/auth";
import { allowRoles } from "../middleware/roles";

import {
  signupRequestOtpSchema,
  signupVerifySchema,
  loginSchema,
  forgotPasswordOtpSchema,
  resetPasswordSchema,
  refreshSchema,
} from "../validators/auth.schema";

import { sendOtpEmail } from "../services/mail";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";

const router = Router();

// Generate 6-digit OTP
function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/*
|--------------------------------------------------------------------------
| SIGNUP: REQUEST OTP
|--------------------------------------------------------------------------
*/
router.post("/signup-request-otp", async (req: Request, res: Response) => {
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

    res.json({ message: "OTP sent successfully" });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| SIGNUP: VERIFY OTP + CREATE ACCOUNT
|--------------------------------------------------------------------------
*/
router.post("/signup-verify", async (req: Request, res: Response) => {
  try {
    const { email, otp, name, password, department, tutor } = req.body;
    const otpDoc = await OtpCode.findOne({ email, purpose: "signup" });

    if (!otpDoc) return res.status(400).json({ message: "OTP not found" });
    if (otpDoc.attempts >= 5)
      return res.status(400).json({ message: "Too many attempts" });
    if (otpDoc.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    const match = await bcrypt.compare(otp, otpDoc.codeHash);
    if (!match) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(400).json({ message: "Invalid OTP" });
    }

    await otpDoc.deleteOne();

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
  name,
  email,
  passwordHash,
  role: "student",
  department,
  tutor,
});

    const access = generateAccessToken({ id: user.id, role: user.role });
    const refresh = generateRefreshToken({ id: user.id, role: user.role });

    res.json({ user, access, refresh });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    const access = generateAccessToken({ id: user.id, role: user.role });
    const refresh = generateRefreshToken({ id: user.id, role: user.role });

    res.json({ user, access, refresh });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| FORGOT PASSWORD → SEND OTP
|--------------------------------------------------------------------------
*/
router.post("/forgot-password-otp", async (req: Request, res: Response) => {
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

    res.json({ message: "OTP sent successfully" });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| RESET PASSWORD
|--------------------------------------------------------------------------
*/
router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = resetPasswordSchema.parse(req.body);

    const otpDoc = await OtpCode.findOne({ email, purpose: "reset" });

    if (!otpDoc) return res.status(400).json({ message: "OTP not found" });
    if (otpDoc.attempts >= 5)
      return res.status(400).json({ message: "Too many attempts" });
    if (otpDoc.expiresAt < new Date())
      return res.status(400).json({ message: "OTP expired" });

    const match = await bcrypt.compare(otp, otpDoc.codeHash);
    if (!match) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne({ email }, { passwordHash });

    await otpDoc.deleteOne();

    res.json({ message: "Password updated successfully" });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

// GET tutors by department
router.get("/tutors", async (req, res) => {
  try {
    const { department } = req.query;

    const tutors = await User.find({
      role: "tutor",
      department,
    }).select("name email");

    res.json({ tutors });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

/*
|--------------------------------------------------------------------------
| REFRESH TOKEN
|--------------------------------------------------------------------------
*/
router.post("/refresh", async (req: Request, res: Response) => {
  try {
    const { refresh } = refreshSchema.parse(req.body);

    const decoded = verifyRefreshToken(refresh);

    const access = generateAccessToken({
      id: decoded.id,
      role: decoded.role,
    });

    res.json({ access });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

/*
|--------------------------------------------------------------------------
| ADMIN: CREATE TUTOR / DEPT ADMIN
|--------------------------------------------------------------------------
*/
router.post(
  "/create-user",
  auth,
  allowRoles("admin"),
  async (req: AuthRequest, res: Response) => {
    try {
      const { name, email, password, role, department } = req.body;

      if (!["tutor", "dept_admin"].includes(role)) {
        return res.status(400).json({
          message: "Role must be tutor or dept_admin",
        });
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "User already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);

 const user = await User.create({
  name,
  email,
  passwordHash,
  role,
  department: department || "",
});

      res.json({
        message: `${role} created successfully`,
        user,
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message });
    }
  }
);

export default router;
