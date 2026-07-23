import mongoose, { Schema, Document } from "mongoose";

export interface IComplaint extends Document {
  title: string;
  description: string;
  category: string;
  department: string;

  student: mongoose.Types.ObjectId;
  tutor?: mongoose.Types.ObjectId; // ✅ optional now

  status:
    | "pending"       // student submitted
    | "approved"      // tutor approved
    | "rejected"      // tutor rejected
    | "open"          // admin stage
    | "in_progress"
    | "resolved";

  adminNotes?: string;
}

const ComplaintSchema = new Schema<IComplaint>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
      enum: ["hostel", "academics", "canteen", "infrastructure", "other"],
    },

    department: {
      type: String,
      required: true,
      enum: ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "GENERAL"],
    },

    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ✅ FIX 1: tutor NOT required
    tutor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    // ✅ FIX 2: add new statuses
    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
        "open",
        "in_progress",
        "resolved",
      ],
      default: "pending",
    },

    adminNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const Complaint = mongoose.model<IComplaint>(
  "Complaint",
  ComplaintSchema
);