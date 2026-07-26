import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized: ({ token }) => !!token,
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/settings/:path*",
    "/billing/:path*",
    "/team/:path*",
    "/activity/:path*",
    "/developers/:path*",
    "/api/user/:path*",
    "/api/api-keys/:path*",
    "/api/team/:path*",
    "/api/activity/:path*",
    "/api/usage/:path*",
  ],
};
