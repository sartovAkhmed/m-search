'use client';

import { useState, useRef, useCallback } from 'react';
import { searchByImage } from '@/lib/search';
import { ProductSkeleton } from './LoadingSpinner';
import ProductCard from './ProductCard';
import type { Product } from '@/types';

export default function ImageSearch() {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Product[] | null>(null);
  const [query, setQuery] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    // Validate type
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Поддерживаемые форматы: JPEG, PNG, WebP, GIF');
      return;
    }

    // Show preview
    const url = URL.createObjectURL(file);
    setPreview(url);
    setResults(null);
    setQuery('');
    setError('');
    setLoading(true);

    try {
      const data = await searchByImage(file);
      setResults(data.results);
      setQuery(data.query);
    } catch {
      setError('Не удалось выполнить поиск по изображению. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset input value so same file can be re-uploaded
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleReset = () => {
    setPreview(null);
    setResults(null);
    setQuery('');
    setError('');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        id="image-search-dropzone"
        className={`relative border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all duration-200 text-center
          ${isDragging
            ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)] scale-[1.01]'
            : 'border-slate-300 hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/40 bg-slate-50'
          }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
          id="image-upload-input"
        />

        {preview ? (
          /* Preview */
          <div className="flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-[var(--color-border)] shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Загруженное изображение" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="btn-secondary text-sm py-2"
              >
                Загрузить другое
              </button>
              {!loading && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary text-sm py-2"
                >
                  Искать снова
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Upload prompt */
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-light)] flex items-center justify-center text-[var(--color-primary)]">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-[var(--color-text)]">
                Перетащите изображение или{' '}
                <span className="text-[var(--color-primary)]">выберите файл</span>
              </p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">JPEG, PNG, WebP, GIF</p>
            </div>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl border border-red-100 text-[var(--color-error)] text-sm font-medium">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
          </svg>
          {error}
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div className="space-y-4">
          <div className="skeleton h-5 w-56 rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => <ProductSkeleton key={i} />)}
          </div>
        </div>
      )}

      {/* Results */}
      {results !== null && !loading && (
        <div className="space-y-4 fade-in">
          {/* Gemini query description */}
          {query && (
            <div className="flex items-start gap-3 p-4 bg-[var(--color-primary-light)] rounded-xl border border-indigo-100">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center text-white shrink-0 mt-0.5">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--color-primary)] mb-1">Анализ Gemini AI:</p>
                <p className="text-sm text-slate-700 leading-relaxed">{query}</p>
              </div>
            </div>
          )}

          {results.length === 0 ? (
            <div className="text-center py-10 text-[var(--color-text-muted)]">
              <svg className="mx-auto mb-3" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <p className="font-medium">Похожие товары не найдены</p>
              <p className="text-sm mt-1">Попробуйте другое изображение</p>
            </div>
          ) : (
            <>
              <p className="font-semibold text-[var(--color-text)]">
                Найдено похожих товаров:{' '}
                <span className="text-[var(--color-primary)]">{results.length}</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
