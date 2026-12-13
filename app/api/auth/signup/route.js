import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";
import { sendVerificationEmail } from "@/helpers/mailer";
import { createRandomToken, hashToken } from "@/helpers/token";

function getEmailFailureMessage(error) {
  const code = typeof error?.code === "string" ? error.code : "";
  const responseCode = Number(error?.responseCode);

  if (error?.message === "Email configuration is incomplete") {
    return "Email settings are incomplete. Check the EMAIL_* values in .env.local.";
  }
  if (code === "EAUTH" || responseCode === 535) {
    return "The email provider rejected SMTP authentication. Check EMAIL_USER and use a valid Gmail App Password.";
  }
  if (
    ["ECONNECTION", "ETIMEDOUT", "ECONNREFUSED", "EHOSTUNREACH", "ENOTFOUND"].includes(
      code
    )
  ) {
    return "Could not connect to the SMTP server. Check EMAIL_HOST, EMAIL_PORT, and network access.";
  }
  if (responseCode >= 500) {
    return "The email provider rejected the sender or recipient. Check EMAIL_FROM and the provider account.";
  }
  return "Unable to send verification email. Check the server log for the SMTP error code.";
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Request body must be a JSON object" },
        { status: 400 }
      );
    }
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role : "user";

    if (!name || name.length > 100) {
      return NextResponse.json(
        { message: "Name must be between 1 and 100 characters" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "A valid email address is required" },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { message: "Password must be between 8 and 72 characters" },
        { status: 400 }
      );
    }

    if (!["user", "hostelOwner"].includes(role)) {
      return NextResponse.json(
        { message: "Public signup allows user or hostelOwner only" },
        { status: 403 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email }).select("_id");
    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = createRandomToken();

    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role,
      isVerified: false,
      verificationTokenHash: hashToken(verificationToken),
      verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    try {
      await sendVerificationEmail(user.email, user.name, verificationToken);
    } catch (emailError) {
      console.error("Verification email failed:", {
        code: emailError?.code,
        responseCode: emailError?.responseCode,
      });
      await User.findByIdAndDelete(user._id);
      return NextResponse.json(
        { message: getEmailFailureMessage(emailError) },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        message: "Account created. Please verify your email.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    if (error?.code === 11000) {
      return NextResponse.json(
        { message: "An account with this email already exists" },
        { status: 409 }
      );
    }

    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "Unable to create account" },
      { status: 500 }
    );
  }
}