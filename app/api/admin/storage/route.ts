import { NextResponse } from 'next/server';
import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { isAuthorized } from '@/lib/auth';
import { r2, BUCKET } from '@/lib/r2';

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let totalBytes = 0;
  let totalObjects = 0;
  let continuationToken: string | undefined;

  do {
    const res = await r2.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        ContinuationToken: continuationToken,
      })
    );
    for (const obj of res.Contents ?? []) {
      totalBytes += obj.Size ?? 0;
      totalObjects++;
    }
    continuationToken = res.NextContinuationToken;
  } while (continuationToken);

  return NextResponse.json({ bytes: totalBytes, objects: totalObjects });
}
