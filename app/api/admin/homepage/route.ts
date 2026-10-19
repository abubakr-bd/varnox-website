import { NextRequest, NextResponse } from 'next/server';
import { getHomepageConfig, updateHomepageConfig } from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  const homepage = await getHomepageConfig();
  return NextResponse.json({ success: true, homepage });
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const body = await req.json();
    const updated = await updateHomepageConfig(body);
    return NextResponse.json({ success: true, homepage: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
