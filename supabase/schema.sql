-- =========================================================================
-- VARNOX BOUTIQUE PARFUMERIE - SUPABASE DATABASE SCHEMA & RLS POLICIES
-- =========================================================================

-- Enable UUID extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. AUTHORIZED ADMINS TABLE
-- Whitelist of authorized Gmail / Admin accounts with role-based access
CREATE TABLE IF NOT EXISTS authorized_admins (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Owner', 'Admin', 'Editor')),
    added_at TIMESTAMPTZ DEFAULT NOW(),
    added_by TEXT
);

-- Seed initial owner account
INSERT INTO authorized_admins (email, role)
VALUES ('owner@varnox-website-omega.vercel.app', 'Owner')
ON CONFLICT (email) DO NOTHING;

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    price NUMERIC NOT NULL,
    compare_at_price NUMERIC,
    discount NUMERIC,
    images TEXT[] DEFAULT '{}',
    thumbnail TEXT,
    category TEXT NOT NULL,
    sub_category TEXT,
    gender TEXT NOT NULL CHECK (gender IN ('Men', 'Women', 'Unisex')),
    fragrance_family TEXT NOT NULL,
    top_notes TEXT[] DEFAULT '{}',
    middle_notes TEXT[] DEFAULT '{}',
    base_notes TEXT[] DEFAULT '{}',
    longevity TEXT DEFAULT '8-10 Hours',
    projection TEXT DEFAULT 'Moderate',
    size TEXT DEFAULT '50ml',
    stock INTEGER DEFAULT 0,
    sku TEXT,
    badge TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    is_bestseller BOOLEAN DEFAULT FALSE,
    is_new BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_slug ON products (slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON products (is_active);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_family ON products (fragrance_family);
CREATE INDEX IF NOT EXISTS idx_products_gender ON products (gender);

-- 3. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    name TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review TEXT NOT NULL,
    product_name TEXT,
    image TEXT,
    date TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. WHATSAPP LEADS TABLE (Analytics & Tracking)
CREATE TABLE IF NOT EXISTS whatsapp_leads (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    product_id TEXT,
    product_name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    size TEXT,
    quantity INTEGER DEFAULT 1,
    source TEXT DEFAULT 'direct',
    device TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_timestamp ON whatsapp_leads (timestamp DESC);

-- 6. HOMEPAGE CONFIG & STORE SETTINGS
CREATE TABLE IF NOT EXISTS store_configs (
    key TEXT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE authorized_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_configs ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current auth user is an authorized admin
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM authorized_admins
    WHERE email = auth.jwt() ->> 'email'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Public can SELECT active products, categories, reviews, configs
CREATE POLICY "Public can view active products" 
ON products FOR SELECT 
USING (is_active = TRUE OR is_admin_user());

CREATE POLICY "Public can view active categories" 
ON categories FOR SELECT 
USING (is_active = TRUE OR is_admin_user());

CREATE POLICY "Public can view active reviews" 
ON reviews FOR SELECT 
USING (is_active = TRUE OR is_admin_user());

CREATE POLICY "Public can view store configs" 
ON store_configs FOR SELECT 
USING (TRUE);

-- Public can INSERT into whatsapp_leads (tracking beacon)
CREATE POLICY "Public can record WhatsApp click leads" 
ON whatsapp_leads FOR INSERT 
WITH CHECK (TRUE);

-- Only verified admins can perform writes
CREATE POLICY "Admins have full access to products"
ON products FOR ALL
USING (is_admin_user())
WITH CHECK (is_admin_user());

CREATE POLICY "Admins have full access to categories"
ON categories FOR ALL
USING (is_admin_user())
WITH CHECK (is_admin_user());

CREATE POLICY "Admins have full access to reviews"
ON reviews FOR ALL
USING (is_admin_user())
WITH CHECK (is_admin_user());

CREATE POLICY "Admins have full access to leads"
ON whatsapp_leads FOR SELECT
USING (is_admin_user());

CREATE POLICY "Admins have full access to configs"
ON store_configs FOR ALL
USING (is_admin_user())
WITH CHECK (is_admin_user());

CREATE POLICY "Admins have full access to admin list"
ON authorized_admins FOR ALL
USING (is_admin_user())
WITH CHECK (is_admin_user());

-- =========================================================================
-- STORAGE: public "uploads" bucket for admin image/poster uploads
-- Run once in Supabase SQL editor (or create the bucket in Storage UI).
-- =========================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', TRUE)
ON CONFLICT (id) DO UPDATE SET public = TRUE;

CREATE POLICY "Public can view uploads"
ON storage.objects FOR SELECT
USING (bucket_id = 'uploads');

CREATE POLICY "Admins can upload images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'uploads' AND is_admin_user());

CREATE POLICY "Admins can update uploads"
ON storage.objects FOR UPDATE
USING (bucket_id = 'uploads' AND is_admin_user());

CREATE POLICY "Admins can delete uploads"
ON storage.objects FOR DELETE
USING (bucket_id = 'uploads' AND is_admin_user());
