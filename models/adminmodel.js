import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9._%+-]+@gmail\.com$/,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    authTokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  { timestamps: true, collection: "admins" }
);

adminSchema.set("toJSON", {
  transform(_document, returnedObject) {
    delete returnedObject.passwordHash;
    delete returnedObject.authTokenVersion;
    delete returnedObject.__v;
    return returnedObject;
  },
});

export default mongoose.models.Admin || mongoose.model("Admin", adminSchema);
