import { NextRequest, NextResponse } from 'next/server';
import { logWhatsAppLead } from '@/lib/data/store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, productName, price, size, quantity, source, device } = body;

    if (!productName || price === undefined) {
      return NextResponse.json(
        { success: false, error: 'Product name and price are required' },
        { status: 400 }
      );
    }

    const lead = await logWhatsAppLead({
      productId,
      productName,
      price: Number(price),
      size: size || 'Standard',
      quantity: Number(quantity) || 1,
      source: source || 'unknown',
      device: device || 'Web',
    });

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error: any) {
    console.error('Error tracking WhatsApp lead:', error);
    return NextResponse.json(
      { success: false, error: 'Tracking error' },
      { status: 500 }
    );
  }
}
