import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return NextResponse.json({
    orders: [
      { id: "ord_2401", customer: "Asha Mehta", total: 1840, status: "Packed" },
      { id: "ord_2402", customer: "Noah Carter", total: 520, status: "Payment pending" },
      { id: "ord_2403", customer: "Mira Iyer", total: 4310, status: "Dispatched" }
    ],
    status: searchParams.get("status") ?? "all"
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json(
    {
      id: `ord_${Math.floor(Math.random() * 9000) + 1000}`,
      status: "Draft",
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
    status: body.status ?? "Updated",
    note: body.note,
    updatedAt: new Date().toISOString()
  });
}
