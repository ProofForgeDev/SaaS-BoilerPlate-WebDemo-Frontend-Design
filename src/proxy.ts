import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // Allow requests carrying an `Authorization: Bearer ...` header to reach
    // the route handler, which does its own API-key verification. This lets
    // public API routes (`/api/usage`, `/api/activity`, ...) accept bearer
    // auth in addition to session cookies.
    authorized: ({ token, req }) =>
      !!token || !!req.headers.get("authorization"),
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/analytics/:path*",
    "/projects/:path*",
    "/integrations/:path*",
    "/settings/:path*",
    "/billing/:path*",
    "/team/:path*",
    "/activity/:path*",
    "/developers/:path*",
    "/changelog/:path*",
    "/api/user/:path*",
    "/api/preferences/:path*",
    "/api/chat/:path*",
    "/api/search/:path*",
    "/api/sessions/:path*",
    "/api/api-keys/:path*",
    "/api/webhooks/:path*",
    "/api/team/:path*",
    "/api/activity/:path*",
    "/api/usage/:path*",
    "/api/projects/:path*",
  ],
};
