import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/helpers/adminAuth";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Admin authentication required" }, { status: 401 });
  }

  try {
    await connectDB();
    const hostels = await Hostel.find()
      .populate("owner", "name email isActive")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ hostels });
  } catch (error) {
    console.error("Admin hostels load error:", error);
    return NextResponse.json({ message: "Unable to load hostels" }, { status: 500 });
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
    const status = typeof body.status === "string" ? body.status : "";

    if (!mongoose.isValidObjectId(id) || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Hostel ID and a valid status are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const hostel = await Hostel.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate("owner", "name email isActive");

    if (!hostel) {
      return NextResponse.json({ message: "Hostel not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: `Hostel ${status}`,
      hostel,
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Admin hostel update error:", error);
    return NextResponse.json(
      { message: "Unable to update hostel" },
      { status: 500 }
    );
  }
}