import { NextResponse } from "next/server";
import { sendPasswordResetEmail } from "@/helpers/forgotpasswordmailer";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";
import { createRandomToken, hashToken } from "@/helpers/token";

const genericResponse = {
  message: "If an active account exists for that email, a reset link will be sent.",
};

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Request body must be a JSON object" },
        { status: 400 }
      );
    }
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "A valid email address is required" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({
      email,
      isVerified: true,
      isActive: true,
    }).select("_id name email");

    if (!user) {
      return NextResponse.json(genericResponse);
    }

    const resetToken = createRandomToken();
    const resetTokenHash = hashToken(resetToken);
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          resetPasswordTokenHash: resetTokenHash,
          resetPasswordTokenExpires: new Date(Date.now() + 60 * 60 * 1000),
        },
      }
    );

    try {
      await sendPasswordResetEmail(user.email, user.name, resetToken);
    } catch (emailError) {
      await User.updateOne(
        { _id: user._id, resetPasswordTokenHash: resetTokenHash },
        {
          $unset: {
            resetPasswordTokenHash: 1,
            resetPasswordTokenExpires: 1,
          },
        }
      );
      console.error("Password reset email failed:", emailError);
      return NextResponse.json(
        { message: "Unable to send a password reset email right now" },
        { status: 503 }
      );
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON request body" }, { status: 400 });
    }
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { message: "Unable to process password reset request" },
      { status: 500 }
    );
  }
}