import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "./i18n/locales";
import { routing } from "./i18n/routing";

const localize = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const segment = request.nextUrl.pathname.split("/")[1];

  // Let the app return a 404 for unsupported language prefixes.
  if (/^[a-z]{2}(?:-[a-z0-9]{2,8})*$/i.test(segment) && !isLocale(segment)) {
    return NextResponse.next();
  }

  return localize(request);
}

export const config = {
  matcher: "/((?!(?:api|_next|_vercel|design-system)(?:/|$)|.*\\..*).*)",
};
