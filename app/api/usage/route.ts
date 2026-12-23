import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getUsage } from "../../lib/plan";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ code: "AUTH" }, { status: 401 });
  }
  return NextResponse.json(await getUsage(userId));
}
