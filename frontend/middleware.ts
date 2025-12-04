// ✅ middleware.ts in root
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { parse } from "cookie";
import jwt from "jsonwebtoken";

export function middleware(request: NextRequest) {
  const cookies = parse(request.headers.get("cookie") || "");
  const token = cookies.session_token ?? "";

  try {
    console.log(token);
    jwt.verify(token, process.env.JWT_SECRET!);
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/dashboard", "/admin/:path*"],
};
