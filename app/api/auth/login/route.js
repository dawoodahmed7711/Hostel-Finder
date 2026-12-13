import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Admin from "@/models/adminmodel";
import User from "@/models/usermodel";
import {
  createAuthToken,
  getAuthTokenMaxAge,
} from "@/helpers/token";
import {
  createAdminToken,
  getAdminCookieOptions,
} from "@/helpers/adminAuth";

const expiredCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 0,
  expires: new Date(0),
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
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const admin = await Admin.findOne({ email }).select(
      "+passwordHash +authTokenVersion"
    );

    if (admin) {
      if (!(await bcrypt.compare(password, admin.passwordHash))) {
        return NextResponse.json(
          { message: "Invalid email or password" },
          { status: 401 }
        );
      }

      if (!admin.isActive) {
        return NextResponse.json(
          { message: "This account has been disabled" },
          { status: 403 }
        );
      }

      const token = createAdminToken(admin);
      const response = NextResponse.json({
        message: "Login successful",
        user: {
          id: admin._id.toString(),
          email: admin.email,
          role: "admin",
        },
      });

      response.cookies.set("auth_token", "", expiredCookieOptions);
      response.cookies.set(
        "admin_token",
        token,
        getAdminCookieOptions(token)
      );
      return response;
    }

    const user = await User.findOne({
      email,
      role: { $in: ["user", "hostelOwner"] },
    }).select(
      "+password +authTokenVersion"
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!user.isVerified) {
      return NextResponse.json(
        { message: "Please verify your email before signing in" },
        { status: 403 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { message: "This account has been disabled" },
        { status: 403 }
      );
    }

    const token = createAuthToken({
      id: user._id.toString(),
      role: user.role,
      ver: user.authTokenVersion,
    });
    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    response.cookies.set("admin_token", "", expiredCookieOptions);
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: getAuthTokenMaxAge(token),
    });

    return response;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Unable to sign in" },
      { status: 500 }
    );
  }
}