import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/helpers/adminAuth";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";
import Hostel from "@/models/hostelschema";
import Booking from "@/models/bookingschema";
import Review from "@/models/reviewschema";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ message: "Admin authentication required" }, { status: 401 });
  }

  try {
    await connectDB();

    const [
      totalUsers,
      totalHostelOwners,
      totalHostels,
      pendingHostelApprovals,
      totalBookings,
      pendingReviewApprovals,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "hostelOwner" }),
      Hostel.countDocuments(),
      Hostel.countDocuments({ status: "pending" }),
      Booking.countDocuments(),
      Review.countDocuments({
        $or: [{ status: "pending" }, { status: { $exists: false } }],
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalHostelOwners,
        totalHostels,
        pendingHostelApprovals,
        totalBookings,
        pendingReviewApprovals,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json(
      { message: "Unable to load dashboard statistics" },
      { status: 500 }
    );
  }
}
