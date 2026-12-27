'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Plus, Edit, Trash2, Star, Eye, EyeOff, X, Check } from 'lucide-react';
import { Review } from '@/lib/types';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRev, setEditingRev] = useState<Partial<Review> | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await fetch('/api/admin/reviews');
      const data = await res.json();
      if (data.success && data.reviews) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openCreateModal = () => {
    setEditingRev({
      name: '',
      rating: 5,
      review: '',
      productName: '',
      isFeatured: true,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (rev: Review) => {
    setEditingRev({ ...rev });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRev?.name || !editingRev.review) return;

    setSubmitting(true);
    try {
      const isUpdating = Boolean(editingRev.id);
      const res = await fetch('/api/admin/reviews', {
        method: isUpdating ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingRev),
      });

      const data = await res.json();
      if (data.success) {
        await fetchReviews();
        setIsModalOpen(false);
        setEditingRev(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      const res = await fetch(`/api/admin/reviews?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (id: string, field: 'isFeatured' | 'isActive') => {
    const rev = reviews.find((r) => r.id === id);
    if (!rev) return;

    const val = !rev[field];
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );

    try {
      await fetch('/api/admin/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, [field]: val }),
      });
    } catch {
      fetchReviews();
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#EFE8E1] shadow-2xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C87D87]">
            Customer Testimonials
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-0.5">
            Reviews ({reviews.length})
          </h1>
          <p className="text-xs text-[#6B6864] mt-1">
            Manage genuine customer feedback, featured homepage testimonials, and ratings.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#1C1917] hover:bg-[#C87D87] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer Review</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-[#EFE8E1] text-xs text-gray-500">
          Loading reviews...
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-[#EFE8E1]">
          <p className="font-serif text-lg text-[#1C1917]">No reviews recorded yet</p>
          <p className="text-xs text-[#6B6864] mt-1">
            You can add real customer messages received via WhatsApp here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-2xl border border-[#EFE8E1] p-5 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-[#C87D87]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#C87D87] text-[#C87D87]'
                            : 'text-[#E5BCA9]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    {rev.isFeatured && (
                      <span className="text-[10px] bg-[#FBEAD6] text-[#A85D67] font-semibold px-2 py-0.5 rounded-full">
                        Featured
                      </span>
                    )}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        rev.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {rev.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#1C1917] italic leading-relaxed">
                  “{rev.review}”
                </p>

                <div className="mt-4 pt-2 border-t border-[#EFE8E1]">
                  <p className="text-xs font-semibold text-[#1C1917]">{rev.name}</p>
                  {rev.productName && (
                    <p className="text-[11px] text-[#6B7556] truncate">
                      Fragrance: {rev.productName}
                    </p>
                  )}
                  <p className="text-[10px] text-[#8A8580] mt-0.5">{rev.date}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 mt-4 border-t border-[#EFE8E1] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(rev.id, 'isFeatured')}
                    className={`text-[10px] px-2 py-1 rounded-md border font-medium ${
                      rev.isFeatured
                        ? 'bg-[#C87D87] text-white border-[#C87D87]'
                        : 'bg-white text-gray-500 border-gray-200'
                    }`}
                  >
                    Feature on Home
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(rev.id, 'isActive')}
                    className="p-1 text-gray-500 hover:text-[#1C1917]"
                    title="Toggle Visibility"
                  >
                    {rev.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(rev)}
                    className="p-1.5 rounded-lg text-[#C87D87] hover:bg-[#F9EBEE]"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {isModalOpen && editingRev && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-[#EFE8E1] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE8E1] pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                {editingRev.id ? 'Edit Review' : 'Add Customer Review'}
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
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingRev.name || ''}
                  onChange={(e) =>
                    setEditingRev({ ...editingRev, name: e.target.value })
                  }
                  placeholder="e.g. Nusrat Jahan"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Rating (1 to 5 Stars)
                </label>
                <select
                  value={editingRev.rating || 5}
                  onChange={(e) =>
                    setEditingRev({ ...editingRev, rating: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                  <option value={3}>⭐⭐⭐ (3 Stars)</option>
                  <option value={2}>⭐⭐ (2 Stars)</option>
                  <option value={1}>⭐ (1 Star)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Purchased Fragrance Name
                </label>
                <input
                  type="text"
                  value={editingRev.productName || ''}
                  onChange={(e) =>
                    setEditingRev({ ...editingRev, productName: e.target.value })
                  }
                  placeholder="e.g. Varnox Saffron Noir"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Review Text *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingRev.review || ''}
                  onChange={(e) =>
                    setEditingRev({ ...editingRev, review: e.target.value })
                  }
                  placeholder="Customer experience with projection, delivery or scent..."
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E5BCA9]/50 rounded-lg text-xs"
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRev.isFeatured ?? true}
                    onChange={(e) =>
                      setEditingRev({ ...editingRev, isFeatured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C87D87]"
                  />
                  <span>Feature on Homepage</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRev.isActive ?? true}
                    onChange={(e) =>
                      setEditingRev({ ...editingRev, isActive: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C87D87]"
                  />
                  <span>Visible</span>
                </label>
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
                  {submitting ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
