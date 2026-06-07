import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json(
    {
      id: `tkt_${Math.floor(Math.random() * 9000) + 1000}`,
      status: "Open",
      ...body,
      createdAt: new Date().toISOString()
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const body = await request.json();
  return NextResponse.json({
    id: body.id,
    status: body.status ?? "Resolved",
    resolution: body.resolution,
    updatedAt: new Date().toISOString()
  });
}
