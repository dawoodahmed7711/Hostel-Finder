import mongoose from "mongoose";

const hostelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    monthlyRent: { type: Number, required: true, min: 0 },
    roomType: { type: String, trim: true, maxlength: 120, default: "" },
    availableRooms: { type: Number, required: true, min: 0, default: 0 },
    facilities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    isAvailable: { type: Boolean, default: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Hostel ||
  mongoose.model("Hostel", hostelSchema);