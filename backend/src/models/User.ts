import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "student" | "tutor" | "admin" | "dept_admin";
  department?: string;   // NEW FIELD
}

const UserSchema = new Schema<IUser>(
  {
    tutor: {
  type: Schema.Types.ObjectId,
  ref: "User",
},
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "tutor", "admin", "dept_admin"],
      default: "student",
    },

    // NEW FIELD
    department: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);
