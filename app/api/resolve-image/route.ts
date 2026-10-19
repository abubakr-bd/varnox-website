import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Resolves an ImgBB page URL (e.g. https://ibb.co/xyz) or HTML embed code
 * into a direct image URL (e.g. https://i.ibb.co/xyz/image.jpg).
 */
export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ success: false, error: 'No URL provided' }, { status: 400 });
    }

    let input = url.trim();

    // Check if input is HTML snippet e.g. <img src="https://i.ibb.co/..." ...>
    const srcMatch = input.match(/src=["'](https?:\/\/[^"']+)["']/i);
    if (srcMatch && srcMatch[1]) {
      input = srcMatch[1];
    }

    // If it's already a direct i.ibb.co or direct image file extension
    if (
      input.includes('i.ibb.co') ||
      input.match(/\.(jpeg|jpg|png|webp|gif|avif)(\?.*)?$/i)
    ) {
      return NextResponse.json({
        success: true,
        directUrl: input,
        resolved: false,
      });
    }

    // If it's an ibb.co viewer page (e.g. https://ibb.co/6yX1234)
    if (input.includes('ibb.co/')) {
      try {
        const response = await fetch(input, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        });

        if (response.ok) {
          const html = await response.text();
          // Extract og:image or twitter:image
          const ogMatch =
            html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
            html.match(/<meta\s+name=["']twitter:image["']\s+content=["']([^"']+)["']/i) ||
            html.match(/<link\s+rel=["']image_src["']\s+href=["']([^"']+)["']/i) ||
            html.match(/src=["'](https:\/\/i\.ibb\.co[^"']+)["']/i);

          if (ogMatch && ogMatch[1]) {
            return NextResponse.json({
              success: true,
              directUrl: ogMatch[1],
              resolved: true,
            });
          }
        }
      } catch (err) {
        console.warn('Failed to fetch ibb.co page:', err);
      }
    }

    // Default return original URL if no resolution was possible
    return NextResponse.json({
      success: true,
      directUrl: input,
      resolved: false,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Resolution failed' },
      { status: 500 }
    );
  }
}
