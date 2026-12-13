import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "hostelOwner"],
      default: "user",
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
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
    favoriteHostels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hostel",
      },
    ],
    verificationTokenHash: {
      type: String,
      select: false,
    },
    verificationTokenExpires: {
      type: Date,
      select: false,
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordTokenExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform(_document, returnedObject) {
    delete returnedObject.password;
    delete returnedObject.verificationTokenHash;
    delete returnedObject.verificationTokenExpires;
    delete returnedObject.resetPasswordTokenHash;
    delete returnedObject.resetPasswordTokenExpires;
    delete returnedObject.__v;
    return returnedObject;
  },
});

export default mongoose.models.User || mongoose.model("User", userSchema);