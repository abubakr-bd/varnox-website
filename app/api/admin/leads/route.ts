import { NextRequest, NextResponse } from 'next/server';
import { getWhatsAppLeads, clearWhatsAppLeads } from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  const leads = await getWhatsAppLeads();
  return NextResponse.json({ success: true, leads });
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  await clearWhatsAppLeads();
  return NextResponse.json({ success: true, message: 'Leads history cleared' });
}
