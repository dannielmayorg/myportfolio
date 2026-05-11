import { redirect } from 'next/navigation';
import { isAuthorized } from '@/lib/auth';
import { getContent } from '@/lib/content';
import AdminDashboard from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const authorized = await isAuthorized();
  if (!authorized) redirect('/admin/login');

  const content = await getContent();

  return <AdminDashboard initialContent={content} />;
}
