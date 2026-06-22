import { NextResponse } from "next/server";
import { getDb, listTagCounts } from "@/lib/db";

export async function GET() {
  const db = getDb();
  return NextResponse.json({ tags: listTagCounts(db) });
}
