import { revalidatePath } from 'next/cache';

export function revalidateStorefront() {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/', 'page');
    revalidatePath('/shop', 'page');
    revalidatePath('/product/[slug]', 'page');
    revalidatePath('/admin', 'page');
    revalidatePath('/admin/products', 'page');
    revalidatePath('/admin/categories', 'page');
    revalidatePath('/admin/reviews', 'page');
    revalidatePath('/admin/homepage', 'page');
    revalidatePath('/admin/settings', 'page');
    revalidatePath('/admin/leads', 'page');
  } catch (error) {
    // Graceful fallback if invoked outside of request context
    console.warn('Cache revalidation notice:', error);
  }
}
