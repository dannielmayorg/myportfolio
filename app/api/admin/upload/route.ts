import { NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { isAuthorized } from '@/lib/auth';
import { r2, BUCKET, PUBLIC_URL } from '@/lib/r2';

export async function POST(req: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File;
  const key = formData.get('key') as string;

  if (!file || !key) {
    return NextResponse.json({ error: 'Missing file or key' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    })
  );

  return NextResponse.json({ publicUrl: `${PUBLIC_URL}/${key}` });
}
