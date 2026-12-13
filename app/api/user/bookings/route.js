import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireRegularUser,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Booking from "@/models/bookingschema";
import Hostel from "@/models/hostelschema";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }
    if (!requireRegularUser(user)) {
      return NextResponse.json({ message: "Verified user account required" }, { status: 403 });
    }

    await connectDB();
    const bookings = await Booking.find({ user: user._id })
      .populate({
        path: "hostel",
        select: "name city address monthlyRent images",
        model: Hostel,
      })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("User booking history error:", error);
    return NextResponse.json(
      { message: "Unable to load booking history" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }
    if (!requireRegularUser(user)) {
      return NextResponse.json({ message: "Verified user account required" }, { status: 403 });
    }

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
    const hostel = await Hostel.findOne({
      _id: body.hostelId,
      status: "approved",
      isAvailable: true,
      availableRooms: { $gt: 0 },
    }).select("_id");

    if (!hostel) {
      return NextResponse.json(
        { message: "This hostel is not currently accepting booking requests" },
        { status: 409 }
      );
    }

    const booking = await Booking.create({
      user: user._id,
      hostel: hostel._id,
      status: "pending",
    });

    return NextResponse.json(
      { message: "Booking request sent", booking },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON request body" }, { status: 400 });
    }
    console.error("Create booking request error:", error);
    return NextResponse.json(
      { message: "Unable to create booking request" },
      { status: 500 }
    );
  }
}