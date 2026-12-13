import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";
import Admin from "@/models/adminmodel";

function getAdminJwtSecret() {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_JWT_SECRET must contain at least 32 characters");
  }
  return secret;
}

export function createAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin._id.toString(),
      scope: "admin",
      ver: admin.authTokenVersion,
    },
    getAdminJwtSecret(),
    { expiresIn: process.env.ADMIN_JWT_EXPIRES_IN || "8h" }
  );
}

function getTokenMaxAge(token) {
  const payload = jwt.decode(token);
  return typeof payload?.exp === "number"
    ? Math.max(0, payload.exp - Math.floor(Date.now() / 1000))
    : 0;
}

export function getAdminCookieOptions(token) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: getTokenMaxAge(token),
  };
}

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return null;

  const secret = getAdminJwtSecret();
  let payload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    return null;
  }

  if (
    !payload ||
    payload.scope !== "admin" ||
    typeof payload.sub !== "string" ||
    typeof payload.ver !== "number"
  ) {
    return null;
  }

  await connectDB();
  const admin = await Admin.findById(payload.sub).select(
    "email isActive +authTokenVersion"
  );

  if (
    !admin ||
    !admin.isActive ||
    payload.ver !== admin.authTokenVersion
  ) {
    return null;
  }

  return admin;
}
