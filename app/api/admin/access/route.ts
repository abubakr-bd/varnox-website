import { NextRequest, NextResponse } from 'next/server';
import { getAdmins, addAdmin, removeAdmin } from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';
import { AdminRole } from '@/lib/types';

export async function GET(req: NextRequest) {
  // Only Owner and Admin can view the admin access list
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  const admins = await getAdmins();
  return NextResponse.json({
    success: true,
    admins,
    currentUserRole: auth.session?.role,
  });
}

export async function POST(req: NextRequest) {
  // Only Owner can add or promote admins
  const auth = await verifyAdminRequest(req, 'Owner');
  if (!auth.success) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Only the store Owner can grant admin access.' },
      { status: 403 }
    );
  }

  try {
    const { email, role } = await req.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid Gmail or email address is required' },
        { status: 400 }
      );
    }

    const assignedRole: AdminRole = ['Owner', 'Admin', 'Editor'].includes(role)
      ? role
      : 'Admin';

    const newAdmin = await addAdmin(
      email,
      assignedRole,
      auth.session?.email || 'Owner'
    );

    return NextResponse.json({ success: true, admin: newAdmin });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  // Only Owner can remove admins
  const auth = await verifyAdminRequest(req, 'Owner');
  if (!auth.success) {
    return NextResponse.json(
      { success: false, error: 'Forbidden: Only the store Owner can revoke admin access.' },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const emailOrId = searchParams.get('id') || searchParams.get('email');

  if (!emailOrId) {
    return NextResponse.json(
      { success: false, error: 'Admin ID or email is required' },
      { status: 400 }
    );
  }

  try {
    await removeAdmin(emailOrId);
    return NextResponse.json({ success: true, message: 'Admin access removed' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to remove admin' },
      { status: 400 }
    );
  }
}
