import { cookies } from "next/headers";
import { verifyAuthToken } from "@/helpers/token";
import { connectDB } from "@/lib/db";
import User from "@/models/usermodel";

export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    return null;
  }

  if (!payload || typeof payload.id !== "string") {
    return null;
  }

  await connectDB();
  const user = await User.findById(payload.id).select(
    "name email role isVerified isActive +authTokenVersion"
  );

  if (!user || payload.ver !== user.authTokenVersion) {
    return null;
  }

  return user;
}

export function requireHostelOwner(user) {
  return Boolean(
    user &&
      user.role === "hostelOwner" &&
      user.isVerified &&
      user.isActive
  );
}

export function requireRegularUser(user) {
  return Boolean(
    user &&
      user.role === "user" &&
      user.isVerified &&
      user.isActive
  );
}
