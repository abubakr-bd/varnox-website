import { NextRequest, NextResponse } from 'next/server';
import {
  getReviews,
  createReview,
  updateReview,
  deleteReview,
} from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  const reviews = await getReviews(true);
  return NextResponse.json({ success: true, reviews });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const body = await req.json();
    if (!body.name || !body.review) {
      return NextResponse.json(
        { success: false, error: 'Customer name and review content are required' },
        { status: 400 }
      );
    }

    const newRev = await createReview({
      name: body.name,
      rating: Number(body.rating) || 5,
      review: body.review,
      productName: body.productName || '',
      image: body.image || '',
      isFeatured: Boolean(body.isFeatured),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    return NextResponse.json({ success: true, review: newRev });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Review ID required' }, { status: 400 });
    }

    const updated = await updateReview(id, updates);
    return NextResponse.json({ success: true, review: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'Review ID required' }, { status: 400 });
  }

  const success = await deleteReview(id);
  return NextResponse.json({ success });
}
