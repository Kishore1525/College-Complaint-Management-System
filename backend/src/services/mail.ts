import nodemailer from "nodemailer";
import { env } from "../config/env";

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: false,
  auth: {
    user: env.smtp.user,
    pass: env.smtp.pass,
  },
});

export async function sendOtpEmail(to: string, otp: string) {
  const mailOptions = {
    from: env.smtp.from,
    to,
    subject: "Your OTP Code",
    html: `
      <div style="font-family: Arial; max-width: 500px; margin: auto;">
        <h2>College Complaint Box</h2>
        <p>Your OTP code is:</p>
        <h1 style="background: #f2f2f2; padding: 10px; text-align: center;">
          ${otp}
        </h1>
        <p>This OTP will expire in <b>10 minutes</b>.</p>
        <p>If you didn’t request this OTP, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}
