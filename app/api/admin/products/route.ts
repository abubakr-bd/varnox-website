import { NextRequest, NextResponse } from 'next/server';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
} from '@/lib/data/store';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  const products = await getProducts(true);
  return NextResponse.json({ success: true, products });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (body.action === 'duplicate' && body.id) {
      const duplicated = await duplicateProduct(body.id);
      if (!duplicated) {
        return NextResponse.json(
          { success: false, error: 'Product not found to duplicate' },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, product: duplicated });
    }

    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { success: false, error: 'Product name and price are required' },
        { status: 400 }
      );
    }

    const newProduct = await createProduct({
      name: body.name,
      slug: body.slug || '',
      description: body.description || '',
      shortDescription: body.shortDescription || '',
      price: Number(body.price),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      discount: body.discount ? Number(body.discount) : null,
      images: Array.isArray(body.images) ? body.images : [body.thumbnail || ''],
      thumbnail: body.thumbnail || (body.images && body.images[0]) || '',
      category: body.category || 'Perfume',
      subCategory: body.subCategory || 'Eau de Parfum',
      gender: body.gender || 'Unisex',
      fragranceFamily: body.fragranceFamily || 'Woody',
      topNotes: Array.isArray(body.topNotes) ? body.topNotes : [],
      middleNotes: Array.isArray(body.middleNotes) ? body.middleNotes : [],
      baseNotes: Array.isArray(body.baseNotes) ? body.baseNotes : [],
      longevity: body.longevity || '8-10 Hours',
      projection: body.projection || 'Moderate',
      size: body.size || '50ml',
      stock: Number(body.stock || 0),
      sku: body.sku || `VNX-${Date.now().toString().slice(-4)}`,
      badge: body.badge || '',
      isFeatured: Boolean(body.isFeatured),
      isBestSeller: Boolean(body.isBestSeller),
      isNew: Boolean(body.isNew),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      sortOrder: Number(body.sortOrder || 0),
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error: any) {
    console.error('Error creating product:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create product' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required for update' },
        { status: 400 }
      );
    }

    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.compareAtPrice !== undefined) {
      updates.compareAtPrice = updates.compareAtPrice ? Number(updates.compareAtPrice) : null;
    }
    if (updates.discount !== undefined) {
      updates.discount = updates.discount ? Number(updates.discount) : null;
    }
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.sortOrder !== undefined) updates.sortOrder = Number(updates.sortOrder);

    const updated = await updateProduct(id, updates);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    console.error('Error updating product:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update product' },
      { status: 500 }
    );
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
      { success: false, error: 'Product ID parameter is required' },
      { status: 400 }
    );
  }

  const success = await deleteProduct(id);
  return NextResponse.json({ success });
}
