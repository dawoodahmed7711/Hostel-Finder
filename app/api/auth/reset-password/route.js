import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";
import { hashToken } from "@/helpers/token";

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Request body must be a JSON object" },
        { status: 400 }
      );
    }
    const token = typeof body.token === "string" ? body.token : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json({ message: "Invalid or expired reset link" }, { status: 400 });
    }
    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { message: "Password must be between 8 and 72 characters" },
        { status: 400 }
      );
    }

    await connectDB();
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.findOneAndUpdate(
      {
        resetPasswordTokenHash: hashToken(token),
        resetPasswordTokenExpires: { $gt: new Date() },
        isVerified: true,
        isActive: true,
      },
      {
        $set: { password: passwordHash },
        $inc: { authTokenVersion: 1 },
        $unset: {
          resetPasswordTokenHash: 1,
          resetPasswordTokenExpires: 1,
        },
      },
      { new: true, runValidators: true }
    ).select("_id");

    if (!user) {
      return NextResponse.json({ message: "Invalid or expired reset link" }, { status: 400 });
    }

    return NextResponse.json({
      message: "Password reset successful. Please sign in with your new password.",
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON request body" }, { status: 400 });
    }
    console.error("Reset password error:", error);
    return NextResponse.json(
      { message: "Unable to reset password" },
      { status: 500 }
    );
  }
}