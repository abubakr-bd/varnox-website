import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/auth/server-auth';
import fs from 'fs';
import { supabaseServer, isSupabaseServerConfigured } from '@/lib/supabase/server';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success) {
    return NextResponse.json({ success: false, error: auth.error }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate mime type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Only JPG, PNG, WEBP, and GIF images are allowed' },
        { status: 400 }
      );
    }

    // Limit size to 5MB
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'Image size must be under 5MB' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split('.').pop() || 'jpg';
    const cleanFileName = `varnox-${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${ext}`;

    // On Vercel the filesystem is read-only, so uploads go to Supabase
    // Storage (public bucket "uploads") whenever Supabase is configured.
    if (isSupabaseServerConfigured && supabaseServer) {
      const { error: uploadError } = await supabaseServer.storage
        .from('uploads')
        .upload(cleanFileName, buffer, { contentType: file.type, upsert: false });
      if (uploadError) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Supabase upload failed: ' +
              uploadError.message +
              '. Make sure a public Storage bucket named "uploads" exists in Supabase.',
          },
          { status: 500 }
        );
      }
      const { data } = supabaseServer.storage.from('uploads').getPublicUrl(cleanFileName);
      return NextResponse.json({ success: true, url: data.publicUrl, fileName: cleanFileName });
    }

    // Local dev fallback: save into public/uploads
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filePath = path.join(uploadsDir, cleanFileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${cleanFileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: cleanFileName,
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Image upload failed' },
      { status: 500 }
    );
  }
}
