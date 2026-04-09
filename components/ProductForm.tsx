'use client';

import { useState, useEffect } from 'react';
import { createProduct, updateProduct, createProductWithUpload } from '@/lib/products';
import { getCategories, createCategory } from '@/lib/categories';
import LoadingSpinner from './LoadingSpinner';
import type { Product, Category } from '@/types';

interface ProductFormProps {
  product?: Product | null; // null = add mode, Product = edit mode
  onSuccess: (product: Product) => void;
  onCancel: () => void;
}

export default function ProductForm({ product, onSuccess, onCancel }: ProductFormProps) {
  const isEditing = !!product;

  // Form state
  const [title, setTitle] = useState(product?.title ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState<string>(product?.price?.toString() ?? '');
  const [mainPhotoUrl, setMainPhotoUrl] = useState(product?.mainPhoto ?? '');
  const [mainPhotoFile, setMainPhotoFile] = useState<File | null>(null);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>(
    product?.categories.map((c) => c.id) ?? []
  );

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');

  // Load categories on mount
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim() || title.length < 2) e.title = 'Название: минимум 2 символа';
    if (!description.trim()) e.description = 'Заполните описание';
    if (!isEditing && !mainPhotoFile && !mainPhotoUrl.trim()) e.photo = 'Добавьте фото товара';
    if (price !== '' && (isNaN(Number(price)) || Number(price) < 0)) e.price = 'Некорректная цена';
    return e;
  };

  const handleToggleCategory = (id: number) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim() || newCategoryName.length < 2) return;
    setAddingCategory(true);
    try {
      const created = await createCategory({ name: newCategoryName.trim() });
      setCategories((prev) => [...prev, created]);
      setSelectedCategoryIds((prev) => [...prev, created.id]);
      setNewCategoryName('');
      setShowNewCategory(false);
    } catch {
      // ignore
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setApiError('');
    setLoading(true);

    try {
      let saved: Product;

      if (!isEditing && mainPhotoFile) {
        // Create with file upload
        const fd = new FormData();
        fd.append('title', title.trim());
        fd.append('description', description.trim());
        fd.append('mainPhoto', mainPhotoFile);
        if (price !== '') fd.append('price', price);
        selectedCategoryIds.forEach((id) => fd.append('categoryIds[]', String(id)));
        saved = await createProductWithUpload(fd);
      } else if (isEditing) {
        // Update JSON
        saved = await updateProduct(product.id, {
          title: title.trim(),
          description: description.trim(),
          mainPhoto: mainPhotoUrl.trim() || product.mainPhoto,
          categoryIds: selectedCategoryIds,
          price: price !== '' ? Number(price) : null,
        });
      } else {
        // Create JSON
        saved = await createProduct({
          title: title.trim(),
          description: description.trim(),
          mainPhoto: mainPhotoUrl.trim(),
          categoryIds: selectedCategoryIds,
          price: price !== '' ? Number(price) : null,
        });
      }

      onSuccess(saved);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setApiError(msg ?? 'Ошибка сохранения. Проверьте данные и попробуйте снова.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--color-border)]">
          <h2 className="text-xl font-bold text-[var(--color-text)]">
            {isEditing ? 'Редактировать товар' : 'Добавить товар'}
          </h2>
          <button onClick={onCancel} className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="pf-title" className="label">Название *</label>
            <input
              id="pf-title"
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
              className={`input ${errors.title ? 'error' : ''}`}
              placeholder="Название товара"
              disabled={loading}
            />
            {errors.title && <p className="error-text">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="pf-desc" className="label">Описание *</label>
            <textarea
              id="pf-desc"
              value={description}
              onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: '' })); }}
              className={`input min-h-[80px] resize-none ${errors.description ? 'error' : ''}`}
              placeholder="Подробное описание товара"
              disabled={loading}
            />
            {errors.description && <p className="error-text">{errors.description}</p>}
          </div>

          {/* Price */}
          <div>
            <label htmlFor="pf-price" className="label">Цена (сом)</label>
            <input
              id="pf-price"
              type="number"
              min="0"
              value={price}
              onChange={(e) => { setPrice(e.target.value); setErrors((p) => ({ ...p, price: '' })); }}
              className={`input ${errors.price ? 'error' : ''}`}
              placeholder="0"
              disabled={loading}
            />
            {errors.price && <p className="error-text">{errors.price}</p>}
          </div>

          {/* Photo */}
          <div>
            <label className="label">Фото товара {!isEditing && '*'}</label>
            <div className="space-y-2">
              {/* File upload */}
              <label
                htmlFor="pf-photo-file"
                className={`flex items-center gap-2 px-4 py-2.5 border-2 border-dashed rounded-xl cursor-pointer transition-colors
                  ${mainPhotoFile ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]' : 'border-slate-300 hover:border-[var(--color-primary)] bg-slate-50'}`}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <span className="text-sm font-medium text-[var(--color-text-muted)]">
                  {mainPhotoFile ? mainPhotoFile.name : 'Загрузить файл'}
                </span>
                <input
                  id="pf-photo-file"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    setMainPhotoFile(f);
                    if (f) setMainPhotoUrl('');
                    setErrors((p) => ({ ...p, photo: '' }));
                  }}
                  disabled={loading}
                />
              </label>

              {/* OR URL */}
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <div className="flex-1 h-px bg-slate-200" />
                <span>или URL</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
              <input
                id="pf-photo-url"
                type="url"
                value={mainPhotoUrl}
                onChange={(e) => { setMainPhotoUrl(e.target.value); if (e.target.value) setMainPhotoFile(null); setErrors((p) => ({ ...p, photo: '' })); }}
                className={`input text-sm ${errors.photo ? 'error' : ''}`}
                placeholder="https://example.com/photo.jpg"
                disabled={loading}
              />
            </div>
            {errors.photo && <p className="error-text">{errors.photo}</p>}
          </div>

          {/* Categories */}
          <div>
            <label className="label">Категории</label>
            {categories.length === 0 ? (
              <p className="text-sm text-[var(--color-text-muted)]">Категории не найдены</p>
            ) : (
              <div className="flex flex-wrap gap-2 mb-3">
                {categories.map((cat) => {
                  const isSelected = selectedCategoryIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleToggleCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                        isSelected
                          ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                          : 'bg-white text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-primary)]'
                      }`}
                      disabled={loading}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Add new category inline */}
            {showNewCategory ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="input flex-1 text-sm"
                  placeholder="Название категории"
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                  disabled={addingCategory}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="btn-primary text-sm py-2 px-4"
                  disabled={addingCategory || newCategoryName.trim().length < 2}
                >
                  {addingCategory ? <LoadingSpinner size="sm" /> : 'Создать'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowNewCategory(false); setNewCategoryName(''); }}
                  className="btn-secondary text-sm py-2 px-3"
                  disabled={addingCategory}
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowNewCategory(true)}
                className="flex items-center gap-1.5 text-sm text-[var(--color-primary)] font-semibold hover:underline"
                disabled={loading}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Создать новую категорию
              </button>
            )}
          </div>

          {/* API error */}
          {apiError && (
            <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-[var(--color-error)] text-sm font-medium">
              {apiError}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel} className="btn-secondary flex-1" disabled={loading}>
              Отмена
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? (
                <><LoadingSpinner size="sm" /> Сохранение...</>
              ) : (
                isEditing ? 'Сохранить' : 'Добавить товар'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
