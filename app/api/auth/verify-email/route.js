import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";
import { hashToken } from "@/helpers/token";

export async function GET(request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return NextResponse.json({ message: "Invalid or expired verification link" }, { status: 400 });
  }

  try {
    await connectDB();
    const user = await User.findOneAndUpdate(
      {
        verificationTokenHash: hashToken(token),
        verificationTokenExpires: { $gt: new Date() },
        isVerified: false,
      },
      {
        $set: { isVerified: true },
        $unset: {
          verificationTokenHash: 1,
          verificationTokenExpires: 1,
        },
      },
      { new: true }
    ).select("_id");

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired verification link" },
        { status: 400 }
      );
    }

    return NextResponse.redirect(new URL("/login?verified=1", request.url));
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json(
      { message: "Unable to verify email" },
      { status: 500 }
    );
  }
}