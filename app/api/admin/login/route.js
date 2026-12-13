import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import Admin from "@/models/adminmodel";
import { connectDB } from "@/lib/db";
import {
  createAdminToken,
  getAdminCookieOptions,
} from "@/helpers/adminAuth";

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

    if (
      !/^[a-z0-9._%+-]+@gmail\.com$/.test(email) ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        { message: "Enter a valid Gmail address and password" },
        { status: 400 }
      );
    }

    await connectDB();
    const admin = await Admin.findOne({ email }).select(
      "+passwordHash +authTokenVersion"
    );

    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return NextResponse.json(
        { message: "Incorrect admin Gmail or password" },
        { status: 401 }
      );
    }
    if (!admin.isActive) {
      return NextResponse.json(
        { message: "This admin account is disabled" },
        { status: 403 }
      );
    }

    const token = createAdminToken(admin);
    const response = NextResponse.json({
      message: "Admin login successful",
      admin: { id: admin._id.toString(), email: admin.email },
    });

    response.cookies.set("admin_token", token, getAdminCookieOptions(token));
    return response;
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Admin login error:", error);
    return NextResponse.json(
      { message: "Unable to complete admin login" },
      { status: 500 }
    );
  }
}
