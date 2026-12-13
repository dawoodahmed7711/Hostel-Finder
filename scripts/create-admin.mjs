import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/adminmodel.js";
import { connectDB } from "../lib/db.js";

const email =
  typeof process.env.ADMIN_EMAIL === "string"
    ? process.env.ADMIN_EMAIL.trim().toLowerCase()
    : "";
const password = process.env.ADMIN_PASSWORD;

if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) {
  throw new Error("Set ADMIN_EMAIL to the administrator's Gmail address");
}

if (
  typeof password !== "string" ||
  password.length < 12 ||
  Buffer.byteLength(password, "utf8") > 72
) {
  throw new Error("ADMIN_PASSWORD must be at least 12 characters and at most 72 bytes");
}

try {
  await connectDB();
  const passwordHash = await bcrypt.hash(password, 12);

  await Admin.findOneAndUpdate(
    { email },
    {
      $set: { passwordHash, isActive: true },
      $inc: { authTokenVersion: 1 },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  console.log(`Admin account ${email} is provisioned with a bcrypt password hash.`);
} finally {
  await mongoose.disconnect();
}
