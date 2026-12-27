'use client';

import React, { useState, useEffect, useTransition, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Check,
  X,
  Sparkles,
  Upload,
  AlertCircle,
  Eye,
  EyeOff,
  Star,
  ChevronDown,
  ArrowUpDown,
  ExternalLink,
  ImageIcon,
  Loader2,
} from 'lucide-react';
import { Product, Category, FragranceFamily, Gender } from '@/lib/types';
import { formatBDT } from '@/lib/whatsapp';

const FAMILIES: FragranceFamily[] = [
  'Woody',
  'Fresh',
  'Floral',
  'Sweet',
  'Oud',
  'Citrus',
  'Musky',
  'Oriental',
];

const GENDERS: Gender[] = ['Men', 'Women', 'Unisex'];

function ProductsManager() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadTab, setUploadTab] = useState<'imgbb' | 'device'>('imgbb');
  const [resolvingUrl, setResolvingUrl] = useState(false);

  // Delete modal confirmation
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.success && Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      } else {
        // Resilient fallback to public data endpoint
        const fbRes = await fetch('/api/data');
        const fbData = await fbRes.json();
        if (fbData.success && fbData.data?.products) {
          setProducts(fbData.data.products);
        }
      }
    } catch (err) {
      console.error('fetchProducts error:', err);
      try {
        const fbRes = await fetch('/api/data');
        const fbData = await fbRes.json();
        if (fbData.success && fbData.data?.products) {
          setProducts(fbData.data.products);
        }
      } catch (e) {
        console.error('Fallback fetch error:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      } else {
        const fbRes = await fetch('/api/data');
        const fbData = await fbRes.json();
        if (fbData.success && fbData.data?.categories) {
          setCategories(fbData.data.categories);
        }
      }
    } catch (err) {
      console.error('fetchCategories error:', err);
      try {
        const fbRes = await fetch('/api/data');
        const fbData = await fbRes.json();
        if (fbData.success && fbData.data?.categories) {
          setCategories(fbData.data.categories);
        }
      } catch (e) {
        console.error('Fallback fetch error:', e);
      }
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Open modal if URL has ?action=new
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreateModal();
    }
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingProduct({
      name: '',
      slug: '',
      description: '',
      shortDescription: '',
      price: 1950,
      compareAtPrice: 2400,
      discount: null,
      images: [
        'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop',
      ],
      thumbnail: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop',
      category: categories[0]?.name || 'Perfume',
      subCategory: 'Extrait de Parfum',
      gender: 'Unisex',
      fragranceFamily: 'Woody',
      topNotes: ['Bergamot', 'Saffron'],
      middleNotes: ['Damascus Rose'],
      baseNotes: ['Oud', 'Amber'],
      longevity: '8 - 10 Hours',
      projection: 'Moderate',
      size: '50ml',
      stock: 20,
      sku: `VNX-${Date.now().toString().slice(-4)}`,
      badge: '',
      isFeatured: false,
      isBestSeller: false,
      isNew: true,
      isActive: true,
      sortOrder: products.length + 1,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct({ ...prod });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'duplicate', id }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (id: string, field: 'isActive' | 'isBestSeller' | 'isNew' | 'isFeatured') => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    const updatedValue = !target[field];
    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: updatedValue } : p))
    );

    try {
      await fetch('/api/admin/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, [field]: updatedValue }),
      });
    } catch (err) {
      console.error(err);
      fetchProducts();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        setDeletingId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || editingProduct.price === undefined) {
      setFormError('Please provide product name and price.');
      return;
    }

    setFormSubmitting(true);
    setFormError('');

    try {
      const isUpdating = Boolean(editingProduct.id);
      const res = await fetch('/api/admin/products', {
        method: isUpdating ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error || 'Failed to save fragrance.');
        setFormSubmitting(false);
        return;
      }

      await fetchProducts();
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (err: any) {
      setFormError(err.message || 'Network error saving product.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setEditingProduct((prev) => {
          if (!prev) return null;
          const currentImages = prev.images || [];
          return {
            ...prev,
            images: [...currentImages, data.url],
            thumbnail: prev.thumbnail || data.url,
          };
        });
      } else {
        alert(data.error || 'Failed to upload image');
      }
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const addImageUrl = async () => {
    const trimmed = imageInput.trim();
    if (!trimmed) return;

    let finalUrl = trimmed;
    // If it's an ImgBB page link (ibb.co/...), auto-resolve to direct image file URL
    if (trimmed.includes('ibb.co')) {
      setResolvingUrl(true);
      try {
        const res = await fetch('/api/resolve-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: trimmed }),
        });
        const data = await res.json();
        if (data.directUrl) {
          finalUrl = data.directUrl;
        }
      } catch (err) {
        console.error('Failed to resolve image URL:', err);
      } finally {
        setResolvingUrl(false);
      }
    }

    setEditingProduct((prev) => {
      if (!prev) return null;
      const imgs = prev.images || [];
      return {
        ...prev,
        images: [...imgs, finalUrl],
        thumbnail: prev.thumbnail || finalUrl,
      };
    });
    setImageInput('');
  };

  const removeImage = (idx: number) => {
    setEditingProduct((prev) => {
      if (!prev) return null;
      const imgs = [...(prev.images || [])];
      imgs.splice(idx, 1);
      return {
        ...prev,
        images: imgs,
        thumbnail: imgs[0] || '',
      };
    });
  };

  const makePrimaryImage = (idx: number) => {
    setEditingProduct((prev) => {
      if (!prev) return null;
      const imgs = [...(prev.images || [])];
      if (idx <= 0 || idx >= imgs.length) return prev;
      const [chosen] = imgs.splice(idx, 1);
      const updated = [chosen, ...imgs];
      return {
        ...prev,
        images: updated,
        thumbnail: updated[0] || '',
      };
    });
  };

  // Filtered display products
  const displayProducts = products.filter((p) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (filterType === 'active') return p.isActive;
    if (filterType === 'inactive') return !p.isActive;
    if (filterType === 'bestseller') return p.isBestSeller;
    if (filterType === 'lowstock') return p.stock <= 5;

    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C87D87]">
            Catalog Management
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            Fragrances ({products.length})
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Add, update prices, upload bottles, toggle best sellers, and organize collections.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#C87D87] text-white px-5 py-3 rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Fragrance</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-[#EFE8E1] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C87D87]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by perfume name, SKU..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/40 rounded-xl text-xs text-[#1C1917] placeholder-[#8A8580] focus:outline-none focus:border-[#C87D87]"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Products' },
            { id: 'active', label: 'Active' },
            { id: 'inactive', label: 'Hidden / Disabled' },
            { id: 'bestseller', label: 'Best Sellers' },
            { id: 'lowstock', label: 'Low Stock' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-lg border transition-all ${
                filterType === tab.id
                  ? 'bg-[#1C1917] text-white border-[#1C1917] font-semibold'
                  : 'bg-[#FAF7F2] text-[#6B6864] border-[#EFE8E1] hover:border-[#E5BCA9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* PRODUCTS DISPLAY */}
      {loading ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-[#EFE8E1] text-xs text-[#6B6864]">
          Loading fragrance inventory...
        </div>
      ) : displayProducts.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-[#EFE8E1]">
          <p className="font-serif text-lg text-[#1C1917]">No fragrances found</p>
          <p className="text-xs text-[#6B6864] mt-1">Try another search or filter.</p>
        </div>
      ) : (
        <>
          {/* MOBILE VIEW: CARDS (Responsive & Touch-Friendly) */}
          <div className="grid grid-cols-1 gap-3 sm:hidden">
            {displayProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-[#EFE8E1] p-3.5 shadow-2xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-[#FAF7F2] shrink-0 border border-[#EFE8E1]">
                    <Image
                      src={p.thumbnail || p.images[0] || 'https://placehold.co/100'}
                      alt={p.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-sm font-semibold text-[#1C1917] truncate">
                        {p.name}
                      </h3>
                      <span className="font-bold text-sm text-[#1C1917]">
                        {formatBDT(p.price)}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#6B6864] truncate">
                      {p.category} • {p.size} • Stock: {p.stock}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1">
                      {p.isBestSeller && (
                        <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded-sm bg-[#C87D87] text-white">
                          Best Seller
                        </span>
                      )}
                      {p.isNew && (
                        <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded-sm bg-[#6B7556] text-[#FBEAD6]">
                          New
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Toggles & Actions */}
                <div className="pt-2 border-t border-[#EFE8E1] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {/* Active toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggle(p.id, 'isActive')}
                      className={`text-[11px] px-2.5 py-1 rounded-md font-medium border flex items-center gap-1 ${
                        p.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                    >
                      {p.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{p.isActive ? 'Active' : 'Hidden'}</span>
                    </button>

                    {/* Best Seller toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggle(p.id, 'isBestSeller')}
                      className={`p-1.5 rounded-md border ${
                        p.isBestSeller
                          ? 'bg-[#C87D87] text-white border-[#C87D87]'
                          : 'bg-white text-gray-400 border-gray-200'
                      }`}
                      title="Toggle Best Seller"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(p.id)}
                      className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="p-1.5 rounded-lg text-[#C87D87] hover:bg-[#F9EBEE]"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingId(p.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP VIEW: CLEAN TABLE */}
          <div className="hidden sm:block bg-white rounded-2xl border border-[#EFE8E1] overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#EFE8E1] text-[#6B7556] font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Fragrance</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Badges</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8E1]">
                {displayProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#FAF7F2] shrink-0 border border-[#EFE8E1]">
                          <Image
                            src={p.thumbnail || p.images[0] || 'https://placehold.co/100'}
                            alt={p.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <p className="font-serif font-semibold text-sm text-[#1C1917]">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-[#8A8580]">{p.sku} • {p.size}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-[#6B6864]">
                      <span>{p.category}</span>
                      <span className="block text-[10px] text-[#8A8580]">
                        {p.fragranceFamily}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-[#1C1917]">
                        {formatBDT(p.price)}
                      </span>
                      {p.compareAtPrice && (
                        <span className="block text-[10px] text-[#8A8580] line-through">
                          {formatBDT(p.compareAtPrice)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded-full text-[10px] ${
                          p.stock <= 0
                            ? 'bg-red-100 text-red-800'
                            : p.stock <= 5
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.stock} units
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle(p.id, 'isActive')}
                        className={`text-[10px] px-2.5 py-1 rounded-md font-semibold border ${
                          p.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-gray-100 text-gray-500 border-gray-200'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggle(p.id, 'isBestSeller')}
                          className={`p-1 rounded-md border ${
                            p.isBestSeller
                              ? 'bg-[#C87D87] text-white border-[#C87D87]'
                              : 'bg-white text-gray-300 border-gray-200 hover:text-gray-500'
                          }`}
                          title="Toggle Best Seller"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggle(p.id, 'isNew')}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border ${
                            p.isNew
                              ? 'bg-[#6B7556] text-[#FBEAD6] border-[#6B7556]'
                              : 'bg-white text-gray-400 border-gray-200'
                          }`}
                          title="Toggle New Arrival"
                        >
                          NEW
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(p.id)}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg text-[#C87D87] hover:bg-[#F9EBEE]"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(p.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ========================================================
          CREATE / EDIT PRODUCT MODAL (Mobile-Optimized)
      ======================================================== */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center sm:p-4 overflow-hidden">
          <div className="bg-[#FAF7F2] w-full max-w-2xl h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl shadow-2xl border-0 sm:border border-[#E5BCA9]/50 overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#EFE8E1] bg-white flex items-center justify-between shrink-0">

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C87D87]">
                  {editingProduct.id ? 'Edit Fragrance' : 'New Creation'}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917]">
                  {editingProduct.name || 'Untitled Fragrance'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Basic Details */}
              <div className="bg-white p-4 rounded-xl border border-[#EFE8E1] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
                  General Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Fragrance Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      placeholder="e.g. Varnox Saffron Noir"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={editingProduct.sku || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, sku: e.target.value })
                      }
                      placeholder="e.g. VNX-SFN-050"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                    Short Description (Hero notes line)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortDescription || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortDescription: e.target.value,
                      })
                    }
                    placeholder="e.g. Persian Saffron • Smoked Oud • Damascus Rose"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                    Full Description & Olfactory Story
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    placeholder="Describe the fragrance character and opening..."
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                  />
                </div>
              </div>

              {/* Pricing & Inventory */}
              <div className="bg-white p-4 rounded-xl border border-[#EFE8E1] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
                  Pricing & Stock
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Price (৳) *
                    </label>
                    <input
                      type="number"
                      required
                      value={editingProduct.price ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Compare Price (৳)
                    </label>
                    <input
                      type="number"
                      value={editingProduct.compareAtPrice ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          compareAtPrice: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      placeholder="Original price"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      value={editingProduct.stock ?? 0}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stock: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Size
                    </label>
                    <input
                      type="text"
                      value={editingProduct.size || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, size: e.target.value })
                      }
                      placeholder="e.g. 50ml, 100ml"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:border-[#C87D87]"
                    />
                  </div>
                </div>
              </div>

              {/* Classification & Fragrance Notes */}
              <div className="bg-white p-4 rounded-xl border border-[#EFE8E1] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
                  Classification & Olfactory Profile
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Category
                    </label>
                    <select
                      value={editingProduct.category || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, category: e.target.value })
                      }
                      className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                      <option value="Perfume">Perfume</option>
                      <option value="Attar">Attar</option>
                      <option value="Gift Sets">Gift Sets</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Gender
                    </label>
                    <select
                      value={editingProduct.gender || 'Unisex'}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          gender: e.target.value as Gender,
                        })
                      }
                      className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    >
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Scent Family
                    </label>
                    <select
                      value={editingProduct.fragranceFamily || 'Woody'}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          fragranceFamily: e.target.value as FragranceFamily,
                        })
                      }
                      className="w-full px-2.5 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    >
                      {FAMILIES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                      Longevity
                    </label>
                    <input
                      type="text"
                      value={editingProduct.longevity || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, longevity: e.target.value })
                      }
                      placeholder="e.g. 8 - 10 Hours"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    />
                  </div>
                </div>

                {/* Notes (Top, Middle, Base) */}
                <div className="space-y-2 pt-2">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#6B7556]">
                      Top Notes (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.topNotes?.join(', ') || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          topNotes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="e.g. Bergamot, Saffron, Cardamom"
                      className="w-full px-3 py-1.5 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#C87D87]">
                      Heart / Middle Notes (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.middleNotes?.join(', ') || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          middleNotes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="e.g. Damascus Rose, Nutmeg, Jasmine"
                      className="w-full px-3 py-1.5 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#5C4033]">
                      Base Notes (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.baseNotes?.join(', ') || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          baseNotes: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="e.g. Cambodian Oud, Amber, Vanilla"
                      className="w-full px-3 py-1.5 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                    />
                  </div>
                </div>
              </div>

              {/* Image Management */}
              <div className="bg-white p-4 rounded-xl border border-[#EFE8E1] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
                      Product Images (পণ্যের ছবি)
                    </h4>
                    <p className="text-[11px] text-[#5C4033]/70">
                      ImgBB বা ডিভাইস থেকে ছবি আপলোড করুন। প্রথম ছবিটিকে প্রধান ছবি (Primary) হিসেবে ব্যবহার করা হবে।
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[#8C7A6B] border border-[#EFE8E1]">
                    {editingProduct.images?.length || 0} Images
                  </span>
                </div>

                {/* Tab Switcher: ImgBB vs From Device */}
                <div className="flex p-1 bg-[#FAF7F2] rounded-lg border border-[#E5BCA9]/40 gap-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setUploadTab('imgbb')}
                    className={`flex-1 py-1.5 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                      uploadTab === 'imgbb'
                        ? 'bg-white text-[#C87D87] shadow-sm font-bold'
                        : 'text-[#8C7A6B] hover:text-[#1C1917]'
                    }`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Option 1: ImgBB / Image URL</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadTab('device')}
                    className={`flex-1 py-1.5 px-3 rounded-md transition-all flex items-center justify-center gap-1.5 ${
                      uploadTab === 'device'
                        ? 'bg-white text-[#C87D87] shadow-sm font-bold'
                        : 'text-[#8C7A6B] hover:text-[#1C1917]'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Option 2: From Device (গ্যালারি / পিসি)</span>
                  </button>
                </div>

                {/* Option 1: ImgBB Tab */}
                {uploadTab === 'imgbb' && (
                  <div className="space-y-2.5 p-3 rounded-lg bg-[#FAF7F2]/60 border border-[#EFE8E1]">
                    <div className="flex items-center justify-between text-xs text-[#5C4033]">
                      <span className="font-medium">
                        ImgBB (ibb.co) বা যেকোনো ডিরেক্ট ইমেজ লিঙ্ক দিন:
                      </span>
                      <a
                        href="https://imgbb.com/upload"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#C87D87] hover:underline text-[11px] font-semibold"
                      >
                        Open ImgBB (imgbb.com) <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={imageInput}
                        onChange={(e) => setImageInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addImageUrl();
                          }
                        }}
                        placeholder="e.g. https://i.ibb.co/... or https://ibb.co/..."
                        className="flex-1 px-3 py-2 bg-white border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#C87D87]"
                      />
                      <button
                        type="button"
                        onClick={addImageUrl}
                        disabled={resolvingUrl || !imageInput.trim()}
                        className="px-4 py-2 bg-[#C87D87] hover:bg-[#B36973] disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
                      >
                        {resolvingUrl ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Resolving...</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Image</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-[10px] text-[#8C7A6B]">
                      💡 টিপস: ImgBB-এর সাধারণ ভিউয়ার লিঙ্ক (ibb.co/abc) দিলেও আমাদের সিস্টেম অটোমেটিক ডিরেক্ট ইমেজ লিঙ্ক তৈরি করে নেবে।
                    </p>
                  </div>
                )}

                {/* Option 2: Device Upload Tab */}
                {uploadTab === 'device' && (
                  <div className="p-3 rounded-lg bg-[#FAF7F2]/60 border border-[#EFE8E1]">
                    <label className="border-2 border-dashed border-[#E5BCA9] hover:border-[#C87D87] rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-white/70 hover:bg-white group">
                      <div className="w-10 h-10 rounded-full bg-[#FBEAD6] flex items-center justify-center text-[#C87D87] mb-2 group-hover:scale-110 transition-transform">
                        {uploadingImage ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Upload className="w-5 h-5" />
                        )}
                      </div>
                      <span className="text-xs font-bold text-[#1C1917]">
                        {uploadingImage ? 'Uploading image...' : 'Click to select image from your device'}
                      </span>
                      <span className="text-[10px] text-[#8C7A6B] mt-0.5">
                        JPG, PNG, WEBP up to 10MB
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                )}

                {/* Image Previews with Controls */}
                {editingProduct.images && editingProduct.images.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7A6B]">
                      Uploaded Photos ({editingProduct.images.length})
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                      {editingProduct.images.map((img, idx) => (
                        <div
                          key={idx}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all group bg-[#F5EFEB] ${
                            idx === 0
                              ? 'border-[#C87D87] shadow-sm'
                              : 'border-[#EFE8E1] hover:border-[#C87D87]/50'
                          }`}
                        >
                          <Image
                            src={img}
                            alt={`Preview ${idx + 1}`}
                            fill
                            className="object-cover"
                            sizes="120px"
                            unoptimized={img.includes('/uploads/')}
                          />
                          {/* Top Action Bar */}
                          <div className="absolute top-1 inset-x-1 flex items-center justify-between z-10">
                            {idx === 0 ? (
                              <span className="text-[9px] font-bold bg-[#C87D87] text-white px-1.5 py-0.5 rounded shadow">
                                ★ Primary
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => makePrimaryImage(idx)}
                                className="text-[9px] font-semibold bg-white/90 hover:bg-white text-[#1C1917] px-1.5 py-0.5 rounded shadow opacity-90 hover:opacity-100 transition-opacity"
                                title="Make this the primary/cover photo"
                              >
                                Set Primary
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="p-1 bg-red-600/90 hover:bg-red-600 text-white rounded-full shadow transition-transform hover:scale-110 ml-auto"
                              title="Delete this image"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 border border-dashed border-[#E5BCA9]/60 rounded-xl bg-[#FAF7F2]/40">
                    <ImageIcon className="w-8 h-8 mx-auto text-[#8C7A6B]/50 mb-1" />
                    <p className="text-xs text-[#8C7A6B]">কোনো ছবি যোগ করা হয়নি। ImgBB বা ডিভাইস থেকে ছবি যোগ করুন।</p>
                  </div>
                )}
              </div>

              {/* Badges & Toggles */}
              <div className="bg-white p-4 rounded-xl border border-[#EFE8E1] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7556]">
                  Status & Badges
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isActive ?? true}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isActive: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#C87D87]"
                    />
                    <span>Active on Store</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isBestSeller ?? false}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isBestSeller: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#C87D87]"
                    />
                    <span>Best Seller</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isNew ?? false}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, isNew: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#C87D87]"
                    />
                    <span>New Arrival</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.isFeatured ?? false}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          isFeatured: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#C87D87]"
                    />
                    <span>Featured</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                    Custom Badge Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.badge || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, badge: e.target.value })
                    }
                    placeholder="e.g. Limited Edition, Masterpiece"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs text-[#1C1917]"
                  />
                </div>
              </div>

              {/* Modal Actions - Sticky Bottom on Phone */}
              <div className="p-3 sm:p-4 bg-white border-t border-[#EFE8E1] sticky bottom-0 z-20 flex items-center justify-between sm:justify-end gap-2 shadow-xs">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#EFE8E1] text-xs font-semibold text-[#6B6864] hover:bg-gray-100 active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#BA8E42] text-white text-xs font-semibold transition-all shadow-sm disabled:opacity-50 active:scale-95 flex items-center gap-1.5"
                >
                  {formSubmitting
                    ? 'Saving...'
                    : editingProduct.id
                    ? 'Update Fragrance'
                    : 'Publish Fragrance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* DELETE CONFIRMATION MODAL */}
      {deletingId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-red-100 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
              Delete Fragrance?
            </h3>
            <p className="text-xs text-[#6B6864] leading-relaxed">
              This action cannot be undone. The perfume will be permanently removed from the catalog.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white shadow-xs"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-center text-gray-500">Loading products...</div>}>
      <ProductsManager />
    </Suspense>
  );
}
