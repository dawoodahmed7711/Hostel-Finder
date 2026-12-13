import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Hostel not found" }, { status: 404 });
    }

    await connectDB();
    const hostel = await Hostel.findOne({ _id: id, status: "approved" })
      .select("name description address city monthlyRent roomType availableRooms facilities images isAvailable owner")
      .populate("owner", "name")
      .lean();

    if (!hostel) {
      return NextResponse.json({ message: "Hostel not found" }, { status: 404 });
    }

    return NextResponse.json({ hostel });
  } catch (error) {
    console.error("Public hostel detail error:", error);
    return NextResponse.json(
      { message: "Unable to load hostel details" },
      { status: 500 }
    );
  }
}
