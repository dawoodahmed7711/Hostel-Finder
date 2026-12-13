import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  requireHostelOwner,
} from "@/helpers/auth";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";
import { getHostelFields, validateHostel } from "@/helpers/hostels";

export async function GET() {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const hostels = await Hostel.find({ owner: owner._id })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ hostels });
}

export async function POST(request) {
  const owner = await getAuthenticatedUser();
  if (!requireHostelOwner(owner)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    if (!validateHostel(body)) {
      return NextResponse.json(
        { message: "Please provide valid hostel details" },
        { status: 400 }
      );
    }

    await connectDB();
    const hostel = await Hostel.create({
      ...getHostelFields(body),
      owner: owner._id,
      status: "pending",
    });

    return NextResponse.json({ hostel }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { message: "Invalid JSON request body" },
        { status: 400 }
      );
    }
    console.error("Owner hostel creation error:", error);
    return NextResponse.json(
      { message: "Unable to create hostel listing" },
      { status: 500 }
    );
  }
}