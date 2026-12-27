export const DEFAULT_WHATSAPP_NUMBER = '8801777808328';
export const DISPLAY_WHATSAPP_NUMBER = '01777-808328';

export interface WhatsAppOrderParams {
  productName: string;
  price: number;
  size?: string;
  quantity?: number;
  sku?: string;
  whatsappNumber?: string;
}

/**
 * Format currency in Bangladeshi Taka standard format (৳)
 */
export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

/**
 * Builds the WhatsApp pre-filled order URL
 */
export function buildWhatsAppOrderUrl({
  productName,
  price,
  size,
  quantity = 1,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: WhatsAppOrderParams): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');

  let message = `Hello Varnox,\nI want to order:\n\nProduct: ${productName}\nPrice: ${formatBDT(price)}`;

  if (size) {
    message += `\nSize: ${size}`;
  }

  if (quantity > 1) {
    message += `\nQuantity: ${quantity}`;
  } else {
    message += `\nQuantity: 1`;
  }

  message += `\n\nPlease let me know the next steps.`;

  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
}

/**
 * Builds a direct general consultation WhatsApp link
 */
export function buildWhatsAppChatUrl(
  message = 'Hello Varnox, I would like to inquire about your fragrance collection and recommendations.',
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER
): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Non-blocking WhatsApp conversion tracking beacon
 */
export async function trackWhatsAppClick(params: {
  productId?: string;
  productName: string;
  price: number;
  size?: string;
  quantity?: number;
  source: string;
}): Promise<void> {
  try {
    if (typeof window !== 'undefined' && 'fetch' in window) {
      // Use keepalive or beacon so navigation does not cancel the request
      fetch('/api/track-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          timestamp: new Date().toISOString(),
          device: window.innerWidth < 768 ? 'Mobile' : window.innerWidth < 1024 ? 'Tablet' : 'Desktop',
        }),
        keepalive: true,
      }).catch(() => {
        // Silent catch to prevent impacting user experience
      });
    }
  } catch {
    // Silent catch
  }
}
