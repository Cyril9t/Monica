import { NextRequest, NextResponse } from "next/server";

const STATE_CHANGING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/api/") || !STATE_CHANGING_METHODS.has(request.method)) {
    return NextResponse.next();
  }

  const origin = request.headers.get("origin");
  const configuredOrigins = (process.env.TRUSTED_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const trustedOrigins = new Set([request.nextUrl.origin, ...configuredOrigins]);

  // if (!origin || !trustedOrigins.has(origin)) {
  //   return NextResponse.json({ message: "Untrusted request origin" }, { status: 403 });
  // }

  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
