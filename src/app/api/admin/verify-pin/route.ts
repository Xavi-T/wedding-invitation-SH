import { NextResponse } from "next/server";

export async function GET() {
  const required = Boolean(process.env.INVITE_ADMIN_PIN?.trim());
  return NextResponse.json({ pinRequired: required });
}

export async function POST(request: Request) {
  const expectedPin = process.env.INVITE_ADMIN_PIN?.trim();
  if (!expectedPin) {
    return NextResponse.json({ valid: true });
  }

  try {
    const body = (await request.json()) as { pin?: string };
    const valid = (body.pin ?? "").trim() === expectedPin;
    return NextResponse.json({ valid }, { status: valid ? 200 : 401 });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
