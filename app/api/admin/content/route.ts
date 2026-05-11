import { NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getContent, putContent } from '@/lib/content';

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const content = await getContent();
  return NextResponse.json(content);
}

export async function PUT(req: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const content = await req.json();
  await putContent(content);
  return NextResponse.json({ ok: true });
}
