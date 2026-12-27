import React from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';
import { AdminRole } from '@/lib/types';
import { verifySessionToken } from '@/lib/auth/admin-key';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const pathname = headerList.get('x-admin-pathname') || '';

  // If on login/unlock page, render only the unlock UI without sidebar/nav
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('varnox_admin_session')?.value;
  const auth = verifySessionToken(sessionToken);

  if (!auth.valid) {
    redirect('/admin/login');
  }

  const userEmail = auth.email || 'owner@varnox-website-omega.vercel.app';
  const userRole: AdminRole = auth.role || 'Owner';

  return (
    <div className="min-h-screen bg-[#F4EFEA] flex flex-col lg:flex-row text-[#1C1917]">
      <AdminNav userEmail={userEmail} userRole={userRole} />
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0 overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}
