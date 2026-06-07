import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({
    id: "cus_demo",
    ...body,
    createdAt: new Date().toISOString()
  });
}
