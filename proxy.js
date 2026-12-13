import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

function verifyUserSession(token) {
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.id !== "string" ||
      typeof payload.ver !== "number" ||
      !["user", "hostelOwner"].includes(payload.role)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function verifyAdminSession(token) {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!token || !secret || secret.length < 32) return null;

  try {
    const payload = jwt.verify(token, secret);
    if (
      !payload ||
      typeof payload !== "object" ||
      payload.scope !== "admin" ||
      typeof payload.sub !== "string" ||
      typeof payload.ver !== "number"
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function dashboardForRole(role) {
  return role === "hostelOwner" ? "/owner" : "/dashboard";
}

function loginRedirect(request) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`
  );
  return NextResponse.redirect(loginUrl);
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const user = verifyUserSession(request.cookies.get("auth_token")?.value);
  const admin = verifyAdminSession(request.cookies.get("admin_token")?.value);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    if (admin) {
      return pathname === "/admin/login"
        ? NextResponse.redirect(new URL("/admin/dashboard", request.url))
        : NextResponse.next();
    }
    if (user) {
      return NextResponse.redirect(
        new URL(dashboardForRole(user.role), request.url)
      );
    }
    return loginRedirect(request);
  }

  const isOwnerRoute = pathname === "/owner" || pathname.startsWith("/owner/");
  if (isOwnerRoute) {
    if (admin) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (!user) return loginRedirect(request);
    if (user.role !== "hostelOwner") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  const isStudentRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  if (isStudentRoute) {
    if (admin) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (!user) return loginRedirect(request);
    if (user.role !== "user") {
      return NextResponse.redirect(new URL("/owner", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/owner",
    "/owner/:path*",
  ],
};