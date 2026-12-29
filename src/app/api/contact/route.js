import { NextResponse } from "next/server";
import contactHandler from "../../../server/contact.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function invoke(request) {
  let status = 200;
  let payload;
  const headers = new Headers();
  const body = request.method === "POST"
    ? await request.json().catch(() => undefined)
    : undefined;
  const req = {
    method: request.method,
    headers: Object.fromEntries(request.headers.entries()),
    body,
  };
  const res = {
    setHeader(name, value) { headers.set(name, String(value)); },
    status(code) { status = code; return this; },
    json(value) { payload = value; return this; },
  };

  await contactHandler(req, res);
  return NextResponse.json(payload ?? null, { status, headers });
}

export async function POST(request) {
  return invoke(request);
}

export async function GET(request) {
  return invoke(request);
}

export async function PUT(request) {
  return invoke(request);
}

export async function PATCH(request) {
  return invoke(request);
}

export async function DELETE(request) {
  return invoke(request);
}
