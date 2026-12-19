import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/documents",
  "/upload",
  "/analyze",
  "/analysis",
  "/settings",
];
const authRoutes = ["/login", "/signup"];
const ADMIN_COOKIE_NAME = "amalda_admin_session";

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token")
    );
}

function applyNoStoreHeaders(response: NextResponse): NextResponse {
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isServerAction =
    request.method !== "GET" || request.headers.has("next-action");

  // Strict edge guard + no-store headers for /admin routes
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isAdminLogin =
      pathname === "/admin/login" || pathname.startsWith("/admin/login/");
    if (!isAdminLogin && !isServerAction) {
      const hasAdminCookie = Boolean(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
      if (!hasAdminCookie) {
        return applyNoStoreHeaders(
          NextResponse.redirect(new URL("/admin/login", request.url))
        );
      }
    }
    return applyNoStoreHeaders(NextResponse.next({ request }));
  }

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // Fast-path: no Supabase session cookie present -> skip Supabase client & network call (0 ms CPU)
  if (!hasSupabaseAuthCookie(request)) {
    if (isProtectedRoute && !isServerAction) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Validates the user's JWT directly with Supabase Auth
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isServerAction) {
    return supabaseResponse;
  }

  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/documents/:path*",
    "/upload/:path*",
    "/analyze/:path*",
    "/analysis/:path*",
    "/settings/:path*",
    "/login",
    "/signup",
  ],
};
