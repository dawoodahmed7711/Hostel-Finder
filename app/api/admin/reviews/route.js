import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/helpers/adminAuth";
import { connectDB } from "@/lib/db";
import Review from "@/models/reviewschema";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "Admin authentication required" },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const reviews = await Review.find({
      $or: [{ status: "pending" }, { status: { $exists: false } }],
    })
      .populate("user", "name")
      .populate("hostel", "name city")
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    return NextResponse.json({
      reviews: reviews.map((review) => ({
        ...review,
        status: review.status || "pending",
      })),
    });
  } catch (error) {
    console.error("Admin reviews load error:", error);
    return NextResponse.json(
      { message: "Unable to load reviews" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { message: "Admin authentication required" },
      { status: 401 }
    );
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
    if (
      !mongoose.isValidObjectId(id) ||
      !["approved", "rejected"].includes(status)
    ) {
      return NextResponse.json(
        { message: "Review ID and a valid status are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const review = await Review.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!review) {
      return NextResponse.json({ message: "Review not found" }, { status: 404 });
    }

    return NextResponse.json({ message: `Review ${status}`, status });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Admin review update error:", error);
    return NextResponse.json(
      { message: "Unable to update review" },
      { status: 500 }
    );
  }
}
