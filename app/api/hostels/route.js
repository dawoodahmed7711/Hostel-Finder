import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Hostel from "@/models/hostelschema";
import Review from "@/models/reviewschema";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const facilityMatchers = {
  "Wi-Fi": /wi[\s-]?fi/i,
  "Air Conditioning": /air[\s-]?conditioning|air[\s-]?conditioned|\bac\b/i,
  "Attached Bathroom": /attached[\s-]?bathroom|en[\s-]?suite/i,
  "Mess / Food": /mess|food|dining/i,
  Laundry: /laundry/i,
  Parking: /parking/i,
  Security: /security|guard/i,
  "CCTV Cameras": /cctv/i,
  "Electricity Backup": /electricity[\s-]?backup|power[\s-]?backup|generator/i,
  "Study Room": /study[\s-]?(room|lounge)|reading[\s-]?room/i,
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = {
      status: "approved",
      isAvailable: true,
      availableRooms: { $gt: 0 },
    };
    const city = searchParams.get("city")?.trim();
    const location = searchParams.get("location")?.trim();
    const keyword = searchParams.get("q")?.trim();
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const minPrice = Number(minPriceParam);
    const maxPrice = Number(maxPriceParam);
    const facilities = [...new Set(searchParams
      .getAll("facility")
      .map((facility) => facility.trim())
      .filter(Boolean))];
    const andConditions = [];

    if ([city, location, keyword].some((value) => value && value.length > 100)) {
      return NextResponse.json(
        { message: "Search terms must be 100 characters or fewer" },
        { status: 400 }
      );
    }

    if (city) query.city = { $regex: escapeRegex(city), $options: "i" };
    if (location) {
      andConditions.push({ $or: [
        { address: { $regex: escapeRegex(location), $options: "i" } },
        { city: { $regex: escapeRegex(location), $options: "i" } },
      ] });
    }
    if (keyword) {
      andConditions.push({ $or: [
        { name: { $regex: escapeRegex(keyword), $options: "i" } },
        { address: { $regex: escapeRegex(keyword), $options: "i" } },
        { city: { $regex: escapeRegex(keyword), $options: "i" } },
      ] });
    }
    if (minPriceParam !== null || maxPriceParam !== null) {
      if (
        (minPriceParam !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
        (maxPriceParam !== null && (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
        (minPriceParam !== null && maxPriceParam !== null && minPrice > maxPrice)
      ) {
        return NextResponse.json(
          { message: "Enter a valid budget range" },
          { status: 400 }
        );
      }
      query.monthlyRent = {};
      if (minPriceParam !== null) query.monthlyRent.$gte = minPrice;
      if (maxPriceParam !== null) query.monthlyRent.$lte = maxPrice;
    }
    if (facilities.some((facility) => !facilityMatchers[facility])) {
      return NextResponse.json(
        { message: "One or more selected facilities are not supported" },
        { status: 400 }
      );
    }
    if (facilities.length) {
      query.facilities = {
        $all: facilities.map((facility) => facilityMatchers[facility]),
      };
    }
    if (andConditions.length) query.$and = andConditions;

    await connectDB();
    const hostels = await Hostel.find(query)
      .select("name description address city monthlyRent roomType availableRooms facilities images isAvailable status owner")
      .populate("owner", "name")
      .sort({ createdAt: -1 })
      .lean();

    const ratingRows = hostels.length
      ? await Review.aggregate([
          {
            $match: {
              status: "approved",
              hostel: { $in: hostels.map((hostel) => hostel._id) },
            },
          },
          {
            $group: {
              _id: "$hostel",
              rating: { $avg: "$rating" },
              reviewCount: { $sum: 1 },
            },
          },
        ])
      : [];
    const ratingsByHostel = new Map(
      ratingRows.map((entry) => [entry._id.toString(), entry])
    );
    const ratedHostels = hostels.map((hostel) => {
      const rating = ratingsByHostel.get(hostel._id.toString());
      return {
        ...hostel,
        rating: rating ? Math.round(rating.rating * 10) / 10 : null,
        reviewCount: rating?.reviewCount || 0,
      };
    });

    return NextResponse.json({ hostels: ratedHostels });
  } catch (error) {
    console.error("Public hostel search error:", error);
    return NextResponse.json(
      { message: "Unable to load hostel listings" },
      { status: 500 }
    );
  }
}
