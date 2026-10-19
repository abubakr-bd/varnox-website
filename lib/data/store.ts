import fs from 'fs';
import path from 'path';
import {
  Product,
  Category,
  Review,
  HomepageConfig,
  StoreSettings,
  WhatsAppLead,
  AdminUser,
  AdminRole,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_HOMEPAGE_CONFIG,
  INITIAL_SETTINGS,
  INITIAL_ADMINS,
} from './initial-data';
import { supabaseServer, isSupabaseServerConfigured } from '../supabase/server';
import { revalidateStorefront } from './revalidate';

interface LocalDatabase {
  products: Product[];
  categories: Category[];
  reviews: Review[];
  homepage: HomepageConfig;
  settings: StoreSettings;
  leads: WhatsAppLead[];
  admins: AdminUser[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// In-memory fallback
let memoryDb: LocalDatabase | null = null;

function getInitialDb(): LocalDatabase {
  return {
    products: [...INITIAL_PRODUCTS],
    categories: [...INITIAL_CATEGORIES],
    reviews: [...INITIAL_REVIEWS],
    homepage: { ...INITIAL_HOMEPAGE_CONFIG },
    settings: { ...INITIAL_SETTINGS },
    leads: [],
    admins: [...INITIAL_ADMINS],
  };
}

/**
 * Always reads freshest state from disk if available to guarantee
 * 100% sync across requests, workers, and storefront pages.
 */
function readLocalDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      if (content && content.trim()) {
        const parsed = JSON.parse(content);
        const data: LocalDatabase = {
          products: parsed.products || INITIAL_PRODUCTS,
          categories: parsed.categories || INITIAL_CATEGORIES,
          reviews: parsed.reviews || INITIAL_REVIEWS,
          homepage: parsed.homepage || INITIAL_HOMEPAGE_CONFIG,
          settings: parsed.settings || INITIAL_SETTINGS,
          leads: parsed.leads || [],
          admins: parsed.admins || INITIAL_ADMINS,
        };
        memoryDb = data;
        return data;
      }
    }
  } catch (error) {
    console.warn('Could not read db.json, using in-memory state:', error);
  }

  if (memoryDb) {
    return memoryDb;
  }

  memoryDb = getInitialDb();
  writeLocalDb(memoryDb);
  return memoryDb;
}

function writeLocalDb(data: LocalDatabase): void {
  memoryDb = data;
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.warn('Could not persist to db.json file:', error);
  }
}

/* ==================== PRODUCTS ==================== */

export async function getProducts(includeInactive = false): Promise<Product[]> {
  if (isSupabaseServerConfigured && supabaseServer) {
    try {
      let query = supabaseServer
        .from('products')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!includeInactive) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(mapSupabaseProduct);
      }
    } catch (e) {
      console.error('Supabase getProducts fallback:', e);
    }
  }

  const db = readLocalDb();
  let list = db.products;
  if (!includeInactive) {
    list = list.filter((p) => p.isActive);
  }
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts(true);
  return products.find((p) => p.slug === slug) || null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const products = await getProducts(true);
  return products.find((p) => p.id === id) || null;
}

export async function createProduct(
  input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Product> {
  const id = `prod-${Date.now()}`;
  const now = new Date().toISOString();
  const slug =
    input.slug ||
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

  const newProduct: Product = {
    ...input,
    id,
    slug,
    createdAt: now,
    updatedAt: now,
  };

  const db = readLocalDb();
  db.products.push(newProduct);
  writeLocalDb(db);
  revalidateStorefront();

  if (isSupabaseServerConfigured && supabaseServer) {
    try {
      await supabaseServer.from('products').insert([mapToSupabaseProduct(newProduct)]);
    } catch (e) {
      console.error('Supabase createProduct sync error:', e);
    }
  }

  return newProduct;
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<Product | null> {
  const db = readLocalDb();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const updated: Product = {
    ...db.products[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  db.products[index] = updated;
  writeLocalDb(db);
  revalidateStorefront();

  if (isSupabaseServerConfigured && supabaseServer) {
    try {
      await supabaseServer
        .from('products')
        .update(mapToSupabaseProduct(updated))
        .eq('id', id);
    } catch (e) {
      console.error('Supabase updateProduct sync error:', e);
    }
  }

  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const db = readLocalDb();
  const beforeCount = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  writeLocalDb(db);
  revalidateStorefront();

  if (isSupabaseServerConfigured && supabaseServer) {
    try {
      await supabaseServer.from('products').delete().eq('id', id);
    } catch (e) {
      console.error('Supabase deleteProduct sync error:', e);
    }
  }

  return db.products.length < beforeCount;
}

export async function duplicateProduct(id: string): Promise<Product | null> {
  const source = await getProductById(id);
  if (!source) return null;

  const copy = await createProduct({
    ...source,
    name: `${source.name} (Copy)`,
    slug: `${source.slug}-copy-${Date.now().toString().slice(-4)}`,
    sku: `${source.sku}-COPY`,
    isNew: true,
  });

  revalidateStorefront();
  return copy;
}

/* ==================== CATEGORIES ==================== */

export async function getCategories(includeInactive = false): Promise<Category[]> {
  const db = readLocalDb();
  let list = db.categories;
  if (!includeInactive) {
    list = list.filter((c) => c.isActive);
  }
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createCategory(
  input: Omit<Category, 'id'>
): Promise<Category> {
  const id = `cat-${Date.now()}`;
  const newCat: Category = {
    ...input,
    id,
    slug:
      input.slug ||
      input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, ''),
  };

  const db = readLocalDb();
  db.categories.push(newCat);
  writeLocalDb(db);
  revalidateStorefront();
  return newCat;
}

export async function updateCategory(
  id: string,
  updates: Partial<Category>
): Promise<Category | null> {
  const db = readLocalDb();
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  db.categories[idx] = { ...db.categories[idx], ...updates };
  writeLocalDb(db);
  revalidateStorefront();
  return db.categories[idx];
}

export async function deleteCategory(id: string): Promise<boolean> {
  const db = readLocalDb();
  const before = db.categories.length;
  db.categories = db.categories.filter((c) => c.id !== id);
  writeLocalDb(db);
  revalidateStorefront();
  return db.categories.length < before;
}

/* ==================== REVIEWS ==================== */

export async function getReviews(includeInactive = false): Promise<Review[]> {
  const db = readLocalDb();
  let list = db.reviews;
  if (!includeInactive) {
    list = list.filter((r) => r.isActive);
  }
  return list;
}

export async function createReview(
  input: Omit<Review, 'id' | 'date'>
): Promise<Review> {
  const id = `rev-${Date.now()}`;
  const newRev: Review = {
    ...input,
    id,
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
  };

  const db = readLocalDb();
  db.reviews.unshift(newRev);
  writeLocalDb(db);
  revalidateStorefront();
  return newRev;
}

export async function updateReview(
  id: string,
  updates: Partial<Review>
): Promise<Review | null> {
  const db = readLocalDb();
  const idx = db.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  db.reviews[idx] = { ...db.reviews[idx], ...updates };
  writeLocalDb(db);
  revalidateStorefront();
  return db.reviews[idx];
}

export async function deleteReview(id: string): Promise<boolean> {
  const db = readLocalDb();
  const before = db.reviews.length;
  db.reviews = db.reviews.filter((r) => r.id !== id);
  writeLocalDb(db);
  revalidateStorefront();
  return db.reviews.length < before;
}

/* ==================== HOMEPAGE CONFIG ==================== */

export async function getHomepageConfig(): Promise<HomepageConfig> {
  const db = readLocalDb();
  return db.homepage;
}

export async function updateHomepageConfig(
  config: HomepageConfig
): Promise<HomepageConfig> {
  const db = readLocalDb();
  db.homepage = config;
  writeLocalDb(db);
  revalidateStorefront();
  return db.homepage;
}

/* ==================== STORE SETTINGS ==================== */

export async function getSettings(): Promise<StoreSettings> {
  const db = readLocalDb();
  return db.settings;
}

export async function updateSettings(
  settings: Partial<StoreSettings>
): Promise<StoreSettings> {
  const db = readLocalDb();
  db.settings = { ...db.settings, ...settings };
  if (settings.adminSecretKey && settings.adminSecretKey.trim()) {
    process.env.ADMIN_SECRET_KEY = settings.adminSecretKey.trim();
  }
  writeLocalDb(db);
  revalidateStorefront();
  return db.settings;
}

/* ==================== WHATSAPP LEADS TRACKING ==================== */

export async function logWhatsAppLead(
  lead: Omit<WhatsAppLead, 'id' | 'timestamp'>
): Promise<WhatsAppLead> {
  const newLead: WhatsAppLead = {
    ...lead,
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };

  const db = readLocalDb();
  db.leads.unshift(newLead);
  if (db.leads.length > 1000) {
    db.leads = db.leads.slice(0, 1000);
  }
  writeLocalDb(db);
  return newLead;
}

export async function getWhatsAppLeads(): Promise<WhatsAppLead[]> {
  const db = readLocalDb();
  return db.leads || [];
}

export async function clearWhatsAppLeads(): Promise<boolean> {
  const db = readLocalDb();
  db.leads = [];
  writeLocalDb(db);
  revalidateStorefront();
  return true;
}

/* ==================== ACCESS CONTROL / ADMINS ==================== */

export async function getAdmins(): Promise<AdminUser[]> {
  const db = readLocalDb();
  return db.admins || [];
}

export async function addAdmin(
  email: string,
  role: AdminRole = 'Admin',
  addedBy?: string
): Promise<AdminUser> {
  const db = readLocalDb();
  const normalizedEmail = email.toLowerCase().trim();

  const existing = db.admins.find(
    (a) => a.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    existing.role = role;
    writeLocalDb(db);
    revalidateStorefront();
    return existing;
  }

  const newAdmin: AdminUser = {
    id: `adm-${Date.now()}`,
    email: normalizedEmail,
    role,
    addedAt: new Date().toISOString(),
    addedBy,
  };

  db.admins.push(newAdmin);
  writeLocalDb(db);
  revalidateStorefront();
  return newAdmin;
}

export async function removeAdmin(idOrEmail: string): Promise<boolean> {
  const db = readLocalDb();
  const normalized = idOrEmail.toLowerCase().trim();
  const before = db.admins.length;

  const target = db.admins.find(
    (a) => a.id === idOrEmail || a.email.toLowerCase() === normalized
  );
  if (target?.role === 'Owner') {
    const ownerCount = db.admins.filter((a) => a.role === 'Owner').length;
    if (ownerCount <= 1) {
      throw new Error('Cannot remove the primary Owner account.');
    }
  }

  db.admins = db.admins.filter(
    (a) => a.id !== idOrEmail && a.email.toLowerCase() !== normalized
  );
  writeLocalDb(db);
  revalidateStorefront();
  return db.admins.length < before;
}

export async function isAuthorizedAdmin(
  email: string
): Promise<{ authorized: boolean; role?: AdminRole }> {
  if (!email) return { authorized: false };
  const db = readLocalDb();
  const normalized = email.toLowerCase().trim();
  const user = db.admins.find((a) => a.email.toLowerCase() === normalized);

  if (user) {
    return { authorized: true, role: user.role };
  }

  return { authorized: false };
}

/* ==================== SUPABASE MAPPERS ==================== */

function mapSupabaseProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    shortDescription: row.short_description || '',
    price: Number(row.price),
    compareAtPrice: row.compare_at_price ? Number(row.compare_at_price) : null,
    discount: row.discount ? Number(row.discount) : null,
    images: row.images || [],
    thumbnail: row.thumbnail || (row.images && row.images[0]) || '',
    category: row.category,
    subCategory: row.sub_category,
    gender: row.gender,
    fragranceFamily: row.fragrance_family,
    topNotes: row.top_notes || [],
    middleNotes: row.middle_notes || [],
    baseNotes: row.base_notes || [],
    longevity: row.longevity || '8-10 Hours',
    projection: row.projection || 'Moderate',
    size: row.size || '50ml',
    stock: Number(row.stock || 0),
    sku: row.sku || '',
    badge: row.badge,
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_bestseller),
    isNew: Boolean(row.is_new),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function mapToSupabaseProduct(p: Product): any {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    short_description: p.shortDescription,
    price: p.price,
    compare_at_price: p.compareAtPrice,
    discount: p.discount,
    images: p.images,
    thumbnail: p.thumbnail,
    category: p.category,
    sub_category: p.subCategory,
    gender: p.gender,
    fragrance_family: p.fragranceFamily,
    top_notes: p.topNotes,
    middle_notes: p.middleNotes,
    base_notes: p.baseNotes,
    longevity: p.longevity,
    projection: p.projection,
    size: p.size,
    stock: p.stock,
    sku: p.sku,
    badge: p.badge,
    is_featured: p.isFeatured,
    is_bestseller: p.isBestSeller,
    is_new: p.isNew,
    is_active: p.isActive,
    sort_order: p.sortOrder,
    updated_at: p.updatedAt,
  };
}
