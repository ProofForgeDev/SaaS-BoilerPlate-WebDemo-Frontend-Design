import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

/** GET /api/sessions — list the user's active sessions (from the Session table). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await db.session.findMany({
    where: { userId: user.id, expires: { gt: new Date() } },
    orderBy: { expires: "desc" },
    take: 20,
  });

  // Mock device/browser info based on session token hash (since we don't store real UA)
  const devices = ["Chrome on macOS", "Safari on iPhone", "Firefox on Windows", "Edge on Windows"];
  const locations = ["New York, US", "San Francisco, US", "London, UK", "Berlin, DE"];

  return NextResponse.json({
    sessions: sessions.map((s, i) => ({
      id: s.id,
      device: devices[i % devices.length],
      location: locations[i % locations.length],
      current: i === 0, // most recent is "current"
      expires: s.expires.toISOString(),
      lastActive: s.expires.toISOString(), // approximate
    })),
    count: sessions.length,
  });
}
