import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { connectDB } from "../db/connect";
import { env } from "../config/env";

async function createAdmin() {
  try {
    await connectDB();

    const existing = await User.findOne({ email: env.adminSeed.email });
    if (existing) {
      console.log("⚠️ Admin already exists:", env.adminSeed.email);
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(env.adminSeed.password, 10);

    await User.create({
      name: env.adminSeed.name,
      email: env.adminSeed.email,
      passwordHash,
      role: "admin",
    });

    console.log("✅ Admin created successfully!");
    console.log("Email:", env.adminSeed.email);
    console.log("Password:", env.adminSeed.password);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error creating admin:", err);
    process.exit(1);
  }
}

createAdmin();
