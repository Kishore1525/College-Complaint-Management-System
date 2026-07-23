import mongoose, { Schema, Document } from "mongoose";

export interface IOtpCode extends Document {
  email: string;
  codeHash: string;
  purpose: "signup" | "reset";
  expiresAt: Date;
  attempts: number;
}

const OtpCodeSchema = new Schema<IOtpCode>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    codeHash: {
      type: String,
      required: true,
    },

    purpose: {
      type: String,
      enum: ["signup", "reset"],
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto delete expired OTPs (MongoDB TTL index)
OtpCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpCode = mongoose.model<IOtpCode>("OtpCode", OtpCodeSchema);
