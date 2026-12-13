import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/helpers/adminAuth";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Admin authentication required" }, { status: 401 });
  }

  try {
    await connectDB();
    const users = await User.find({
      role: { $in: ["user", "hostelOwner"] },
    })
      .select("name email role isVerified isActive createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Admin users load error:", error);
    return NextResponse.json({ message: "Unable to load users" }, { status: 500 });
  }
}

export async function PATCH(request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Admin authentication required" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Request body must be a JSON object" },
        { status: 400 }
      );
    }
    const id = typeof body.id === "string" ? body.id : "";

    if (!mongoose.isValidObjectId(id) || typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { message: "User ID and isActive are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOneAndUpdate(
      { _id: id, role: { $ne: "admin" } },
      { isActive: body.isActive },
      { new: true, runValidators: true }
    ).select("name email role isVerified isActive");

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Account status updated", user });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Admin user update error:", error);
    return NextResponse.json(
      { message: "Unable to update account" },
      { status: 500 }
    );
  }
}