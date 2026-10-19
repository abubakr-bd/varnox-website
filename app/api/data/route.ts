import { NextResponse } from 'next/server';
import {
  getProducts,
  getCategories,
  getReviews,
  getHomepageConfig,
  getSettings,
} from '@/lib/data/store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const [products, categories, reviews, homepage, settings] = await Promise.all([
      getProducts(false),
      getCategories(false),
      getReviews(false),
      getHomepageConfig(),
      getSettings(),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          products,
          categories,
          reviews,
          homepage,
          settings,
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  } catch (error: any) {
    console.error('Error fetching public store data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load fragrance collection' },
      { status: 500 }
    );
  }
}
