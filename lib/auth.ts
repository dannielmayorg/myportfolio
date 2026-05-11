import { cookies } from 'next/headers';

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function generateToken(password: string): Promise<string> {
  return sha256(password + process.env.R2_SECRET_ACCESS_KEY);
}

export async function isAuthorized(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_token')?.value;
  if (!token) return false;
  const expected = await generateToken(process.env.ADMIN_PASSWORD!);
  return token === expected;
}
