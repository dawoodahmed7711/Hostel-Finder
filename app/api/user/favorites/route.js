import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireRegularUser,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";
import User from "@/models/usermodel";

async function getRegularUser() {
  const user = await getAuthenticatedUser();
  return requireRegularUser(user) ? user : null;
}

export async function GET() {
  const user = await getRegularUser();
  if (!user) {
    return NextResponse.json({ message: "Sign in as a verified user" }, { status: 401 });
  }

  await connectDB();
  const savedUser = await User.findById(user._id).select("favoriteHostels").lean();
  return NextResponse.json({
    favoriteIds: (savedUser?.favoriteHostels || []).map((id) => id.toString()),
  });
}

export async function POST(request) {
  const user = await getRegularUser();
  if (!user) {
    return NextResponse.json({ message: "Sign in as a verified user" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.hostelId !== "string" ||
      !mongoose.isValidObjectId(body.hostelId)
    ) {
      return NextResponse.json({ message: "Valid hostel ID is required" }, { status: 400 });
    }

    await connectDB();
    const hostel = await Hostel.exists({
      _id: body.hostelId,
      status: "approved",
    });
    if (!hostel) {
      return NextResponse.json({ message: "Hostel not found" }, { status: 404 });
    }

    await User.updateOne(
      { _id: user._id, role: "user", isVerified: true, isActive: true },
      { $addToSet: { favoriteHostels: body.hostelId } }
    );
    return NextResponse.json({ message: "Hostel saved" });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON request body" }, { status: 400 });
    }
    console.error("Save favorite error:", error);
    return NextResponse.json({ message: "Unable to save hostel" }, { status: 500 });
  }
}

export async function DELETE(request) {
  const user = await getRegularUser();
  if (!user) {
    return NextResponse.json({ message: "Sign in as a verified user" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.hostelId !== "string" ||
      !mongoose.isValidObjectId(body.hostelId)
    ) {
      return NextResponse.json({ message: "Valid hostel ID is required" }, { status: 400 });
    }

    await connectDB();
    await User.updateOne(
      { _id: user._id, role: "user", isVerified: true, isActive: true },
      { $pull: { favoriteHostels: body.hostelId } }
    );
    return NextResponse.json({ message: "Hostel removed from saved list" });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON request body" }, { status: 400 });
    }
    console.error("Remove favorite error:", error);
    return NextResponse.json({ message: "Unable to update saved hostels" }, { status: 500 });
  }
}
