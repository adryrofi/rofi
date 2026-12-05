import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  if (pathname === "/token" || pathname.startsWith("/token/")) {
    const password = process.env.TOKEN_PAGE_PASSWORD;
    const authorization = req.headers.get("authorization")?.match(/^Basic\s+(\S+)$/i)?.[1];
    const headers = { "Cache-Control": "private, no-store" };

    if (!password) {
      return new NextResponse("Accesso temporaneamente indisponibile.", { status: 503, headers });
    }

    const expected = Buffer.from(`helpdesk:${password}`).toString("base64");
    const digest = (value: string) => createHash("sha256").update(value).digest();
    if (!authorization || !timingSafeEqual(digest(authorization), digest(expected))) {
      return new NextResponse("Autenticazione richiesta.", {
        status: 401,
        headers: { ...headers, "WWW-Authenticate": 'Basic realm="Rofi Token", charset="UTF-8"' },
      });
    }

    return NextResponse.next({ headers });
  }

  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
  const isLoginPage = req.nextUrl.pathname.startsWith("/login");

  const authCookie = req.cookies.get("rofi_admin_auth");

  if (isAdminRoute && !authCookie) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isLoginPage && authCookie) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/token/:path*"],
};