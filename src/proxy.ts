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

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token")
    );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  // Never intercept Server Action POST requests with an HTTP redirect,
  // as Next.js expects an RSC flight payload from Server Actions.
  const isServerAction =
    request.method !== "GET" || request.headers.has("next-action");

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
