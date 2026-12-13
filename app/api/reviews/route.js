import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireRegularUser,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";
import Review from "@/models/reviewschema";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const hostelId = searchParams.get("hostelId");
    const limitValue = Number(searchParams.get("limit") || 6);
    const limit = Number.isInteger(limitValue)
      ? Math.min(Math.max(limitValue, 1), 50)
      : 6;
    const pageValue = Number(searchParams.get("page") || 1);
    const page = Number.isInteger(pageValue) && pageValue > 0
      ? Math.min(pageValue, 10000)
      : 1;

    if (hostelId && !mongoose.isValidObjectId(hostelId)) {
      return NextResponse.json({ message: "Invalid hostel ID" }, { status: 400 });
    }

    await connectDB();
    const matchingReviews = await Review.find({
      status: "approved",
      ...(hostelId ? { hostel: hostelId } : {}),
    })
      .populate({
        path: "hostel",
        match: { status: "approved" },
        select: "name city",
      })
      .populate({ path: "user", select: "name" })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit + 1)
      .lean();
    const hasMore = matchingReviews.length > limit;

    return NextResponse.json({
      reviews: matchingReviews
        .slice(0, limit)
        .filter((review) => review.hostel && review.user),
      page,
      hasMore,
    });
  } catch (error) {
    console.error("Public reviews load error:", error);
    return NextResponse.json(
      { message: "Unable to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!requireRegularUser(user)) {
      return NextResponse.json(
        { message: "Sign in with a verified student account to add a review" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const hostelId =
      typeof body?.hostelId === "string" ? body.hostelId.trim() : "";
    const comment =
      typeof body?.comment === "string" ? body.comment.trim() : "";
    const rating = Number(body?.rating);

    if (
      !mongoose.isValidObjectId(hostelId) ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      comment.length < 10 ||
      comment.length > 1000
    ) {
      return NextResponse.json(
        {
          message:
            "Choose a hostel, select a 1–5 star rating, and write 10–1000 characters.",
        },
        { status: 400 }
      );
    }

    await connectDB();
    const hostel = await Hostel.exists({
      _id: hostelId,
      status: "approved",
    });
    if (!hostel) {
      return NextResponse.json(
        { message: "Only approved hostels can receive reviews" },
        { status: 404 }
      );
    }

    const review = await Review.create({
      user: user._id,
      hostel: hostelId,
      rating,
      comment,
      status: "pending",
    });
    return NextResponse.json(
      {
        message: "Your review was submitted and is waiting for admin approval.",
        reviewId: review._id,
        status: review.status,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    if (error?.code === 11000) {
      return NextResponse.json(
        { message: "You have already reviewed this hostel" },
        { status: 409 }
      );
    }
    console.error("Create review error:", error);
    return NextResponse.json(
      { message: "Unable to save your review" },
      { status: 500 }
    );
  }
}
