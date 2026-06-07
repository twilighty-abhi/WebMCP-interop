import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return NextResponse.json({
    customers: [
      { id: "cus_1001", name: "Asha Mehta", tier: "Gold", status: "Active" },
      { id: "cus_1002", name: "Noah Carter", tier: "Silver", status: "At risk" },
      { id: "cus_1003", name: "Mira Iyer", tier: "Platinum", status: "Active" }
    ],
    query: searchParams.get("q") ?? "",
    segment: searchParams.get("segment") ?? "all"
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json(
    {
      id: `cus_${Math.floor(Math.random() * 9000) + 1000}`,
      ...body,
      createdAt: new Date().toISOString()
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const body = await request.json();
  return NextResponse.json({
    ...body,
    updatedAt: new Date().toISOString()
  });
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({
    deleted: true,
    id: body.id ?? "unknown",
    deletedAt: new Date().toISOString()
  });
}
