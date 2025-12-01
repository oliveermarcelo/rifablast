import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.API_URL || 'http://localhost:4000';

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const target = `${API_URL}/${params.path.join('/')}${req.nextUrl.search}`;
  const res = await fetch(target, { headers: { Authorization: req.headers.get('authorization') ?? '' } });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const body = await req.json();
  const target = `${API_URL}/${params.path.join('/')}`;
  const res = await fetch(target, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: req.headers.get('authorization') ?? '' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
