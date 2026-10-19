import { NextRequest, NextResponse } from 'next/server';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  const categories = await getCategories(true);
  return NextResponse.json({ success: true, categories });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Admin');
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 403 });
  }

  try {
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: 'Category name is required' },
        { status: 400 }
      );
    }

    const newCategory = await createCategory({
      name: body.name,
      slug: body.slug || '',
      description: body.description || '',
      image: body.image || 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop',
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    return NextResponse.json({ success: true, category: newCategory });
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
      return NextResponse.json(
        { success: false, error: 'Category ID is required' },
        { status: 400 }
      );
    }

    const updated = await updateCategory(id, updates);
    return NextResponse.json({ success: true, category: updated });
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
    return NextResponse.json(
      { success: false, error: 'Category ID is required' },
      { status: 400 }
    );
  }

  const success = await deleteCategory(id);
  return NextResponse.json({ success });
}
