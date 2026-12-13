import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireHostelOwner,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";
import { getHostelFields, validateHostel } from "@/helpers/hostels";

export async function PATCH(request, { params }) {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ message: "Invalid hostel ID" }, { status: 400 });
    }

    const body = await request.json();
    if (!validateHostel(body)) {
      return NextResponse.json(
        { message: "Please provide valid hostel details" },
        { status: 400 }
      );
    }

    await connectDB();
    const hostel = await Hostel.findOne({ _id: id, owner: owner._id });

    if (!hostel) {
      return NextResponse.json({ message: "Hostel listing not found" }, { status: 404 });
    }

    const fields = getHostelFields(body);
    const reviewFields = [
      "name",
      "description",
      "address",
      "city",
      "monthlyRent",
      "roomType",
      "facilities",
      "images",
    ];
    const needsReview = reviewFields.some((field) => {
      const currentValue =
        field === "roomType" ? hostel.roomType || "" : hostel[field];
      return JSON.stringify(currentValue) !== JSON.stringify(fields[field]);
    });
    Object.assign(hostel, fields);
    if (needsReview) {
      hostel.status = "pending";
    }
    await hostel.save();

    return NextResponse.json({ hostel });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Owner hostel update error:", error);
    return NextResponse.json(
      { message: "Unable to update hostel listing" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid hostel ID" }, { status: 400 });
  }

  await connectDB();
  const hostel = await Hostel.findOneAndDelete({ _id: id, owner: owner._id });

  if (!hostel) {
    return NextResponse.json({ message: "Hostel listing not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Hostel listing deleted" });
}
