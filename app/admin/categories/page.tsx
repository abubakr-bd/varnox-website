'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { FolderTree, Plus, Edit, Trash2, X, Check, Upload, Eye, EyeOff } from 'lucide-react';
import { Category } from '@/lib/types';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      if (data.success && data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCat({
      name: '',
      slug: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop',
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCat({ ...cat });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat?.name) return;

    setSubmitting(true);
    try {
      const isUpdating = Boolean(editingCat.id);
      const res = await fetch('/api/admin/categories', {
        method: isUpdating ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCat),
      });

      const data = await res.json();
      if (data.success) {
        await fetchCategories();
        setIsModalOpen(false);
        setEditingCat(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleActive = async (id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;

    const updated = !cat.isActive;
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: updated } : c))
    );

    try {
      await fetch('/api/admin/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: updated }),
      });
    } catch {
      fetchCategories();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setEditingCat((prev) => ({ ...prev, image: data.url }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#6B7556]">
            Catalog Hierarchy
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            Categories ({categories.length})
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Manage category cards, cover imagery, and storefront ordering.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#C87D87] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-[#EFE8E1] text-xs text-gray-500">
          Loading categories...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-[#EFE8E1] overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              <div className="relative aspect-[16/9] w-full bg-[#FAF7F2]">
                <Image
                  src={cat.image || 'https://placehold.co/600x400'}
                  alt={cat.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute top-2.5 right-2.5">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      cat.isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-700 text-white'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#1C1917]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#6B6864] mt-1 line-clamp-2">
                    {cat.description || 'No description provided.'}
                  </p>
                  <p className="text-[10px] text-[#8A8580] mt-1 font-mono">
                    Slug: /{cat.slug} • Order: {cat.sortOrder}
                  </p>
                </div>

                <div className="pt-4 mt-3 border-t border-[#EFE8E1] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat.id)}
                    className="text-xs text-[#6B6864] hover:text-[#1C1917] flex items-center gap-1 font-medium"
                  >
                    {cat.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{cat.isActive ? 'Hide' : 'Show'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      className="p-1.5 rounded-lg text-[#C87D87] hover:bg-[#F9EBEE]"
                      title="Edit Category"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit/Create Category Modal */}
      {isModalOpen && editingCat && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-[#EFE8E1] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE8E1] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                {editingCat.id ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCat.name || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, name: e.target.value })
                  }
                  placeholder="e.g. Artisanal Attar"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCat.description || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, description: e.target.value })
                  }
                  placeholder="Short summary for the category card..."
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Cover Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingCat.image || ''}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, image: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                  />
                  <label className="cursor-pointer px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/60 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editingCat.sortOrder || 0}
                    onChange={(e) =>
                      setEditingCat({
                        ...editingCat,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCat.isActive ?? true}
                      onChange={(e) =>
                        setEditingCat({
                          ...editingCat,
                          isActive: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#C87D87]"
                    />
                    <span>Active on site</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFE8E1] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#1C1917] hover:bg-[#C87D87] text-white text-xs font-semibold"
                >
                  {submitting ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
