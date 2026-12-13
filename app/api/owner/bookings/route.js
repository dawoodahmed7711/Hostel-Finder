import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireHostelOwner,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Booking from "@/models/bookingschema";
import Hostel from "@/models/hostelschema";

export async function GET() {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    await connectDB();
    const hostels = await Hostel.find({ owner: owner._id }).select("_id");
    const bookings = await Booking.find({
      hostel: { $in: hostels.map((hostel) => hostel._id) },
    })
      .populate("user", "name email")
      .populate("hostel", "name city")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Owner booking requests error:", error);
    return NextResponse.json(
      { message: "Unable to load booking requests" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof body.id !== "string" ||
      !mongoose.isValidObjectId(body.id) ||
      !["confirmed", "rejected"].includes(body.status)
    ) {
      return NextResponse.json(
        { message: "Booking ID and valid status are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const session = await mongoose.startSession();
    let updatedBooking;

    try {
      await session.withTransaction(async () => {
        const pendingBooking = await Booking.findOne({
          _id: body.id,
          status: "pending",
        }).session(session);

        if (!pendingBooking) {
          throw new BookingActionError("Pending booking request not found", 404);
        }

        const ownedHostel = await Hostel.findOne({
          _id: pendingBooking.hostel,
          owner: owner._id,
        }).session(session);

        if (!ownedHostel) {
          throw new BookingActionError("Pending booking request not found", 404);
        }

        if (body.status === "confirmed") {
          const availableHostel = await Hostel.findOneAndUpdate(
            {
              _id: ownedHostel._id,
              owner: owner._id,
              status: "approved",
              isAvailable: true,
              availableRooms: { $gt: 0 },
            },
            { $inc: { availableRooms: -1 } },
            { new: true, session }
          );

          if (!availableHostel) {
            throw new BookingActionError(
              "No rooms are currently available to accept this request",
              409
            );
          }

          if (availableHostel.availableRooms === 0) {
            await Hostel.updateOne(
              { _id: availableHostel._id },
              { $set: { isAvailable: false } },
              { session }
            );
          }
        }

        updatedBooking = await Booking.findOneAndUpdate(
          { _id: pendingBooking._id, status: "pending" },
          { $set: { status: body.status, processedAt: new Date() } },
          { new: true, runValidators: true, session }
        );

        if (!updatedBooking) {
          throw new BookingActionError(
            "Booking request has already been processed",
            409
          );
        }
      });
    } finally {
      await session.endSession();
    }

    await updatedBooking.populate([
      { path: "user", select: "name email" },
      { path: "hostel", select: "name city" },
    ]);

    return NextResponse.json({ booking: updatedBooking });
  } catch (error) {
    if (error instanceof BookingActionError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Owner booking update error:", error);
    return NextResponse.json(
      { message: "Unable to update booking request" },
      { status: 500 }
    );
  }
}

class BookingActionError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
