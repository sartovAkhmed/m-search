'use client';

import { useState, useEffect, useMemo } from 'react';
import { getProducts } from '@/lib/products';
import { getCategories } from '@/lib/categories';
import ProductCard from '@/components/ProductCard';
import SearchBar from '@/components/SearchBar';
import ImageSearch from '@/components/ImageSearch';
import CategoryFilter from '@/components/CategoryFilter';
import { ProductSkeleton } from '@/components/LoadingSpinner';
import type { Product, Category } from '@/types';

type SearchMode = 'text' | 'image';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchMode, setSearchMode] = useState<SearchMode>('text');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  // Fetch products and categories on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [prods, cats] = await Promise.all([getProducts(), getCategories()]);
        setProducts(prods);
        setCategories(cats);
      } catch {
        setError('Не удалось загрузить товары. Проверьте соединение.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Client-side filtering
  const filtered = useMemo(() => {
    let list = products;

    // Text search by title
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => p.title.toLowerCase().includes(q));
    }

    // Category filter
    if (selectedCategory !== null) {
      list = list.filter((p) => p.categories.some((c) => c.id === selectedCategory));
    }

    return list;
  }, [products, searchQuery, selectedCategory]);

  return (
    <div className="page-container">
      {/* Hero section */}
      <section className="mb-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[var(--color-text)] tracking-tight leading-tight">
            Найдите всё,{' '}
            <span className="text-[var(--color-primary)]">что нужно</span>
          </h1>
          <p className="mt-3 text-lg text-[var(--color-text-muted)] max-w-xl mx-auto">
            Поиск по названию или загрузите фото — Gemini AI найдёт похожие товары
          </p>
        </div>

        {/* Search mode tabs */}
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl mb-4">
            <button
              id="tab-text-search"
              onClick={() => setSearchMode('text')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                searchMode === 'text'
                  ? 'bg-white text-[var(--color-primary)] shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" d="m21 21-4.35-4.35" />
              </svg>
              По названию
            </button>
            <button
              id="tab-image-search"
              onClick={() => setSearchMode('image')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                searchMode === 'image'
                  ? 'bg-white text-[var(--color-primary)] shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
              </svg>
              По изображению
            </button>
          </div>

          {searchMode === 'text' ? (
            <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Название товара..." />
          ) : (
            <ImageSearch />
          )}
        </div>
      </section>

      {/* Product catalog — shown in text mode */}
      {searchMode === 'text' && (
        <section>
          {/* Category filter */}
          {categories.length > 0 && (
            <div className="mb-6">
              <CategoryFilter
                categories={categories}
                selected={selectedCategory}
                onChange={setSelectedCategory}
              />
            </div>
          )}

          {/* Stats row */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title text-2xl">
              {searchQuery || selectedCategory !== null ? 'Результаты поиска' : 'Каталог товаров'}
            </h2>
            {!loading && (
              <span className="text-sm text-[var(--color-text-muted)] font-medium">
                {filtered.length} {filtered.length === 1 ? 'товар' : filtered.length < 5 ? 'товара' : 'товаров'}
              </span>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100 mb-6">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="var(--color-error)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75M12 16.5h.007M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium text-[var(--color-error)]">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="ml-auto text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                Обновить
              </button>
            </div>
          )}

          {/* Skeleton grid */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filtered.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
                <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[var(--color-text)] mb-2">Товары не найдены</h3>
              <p className="text-[var(--color-text-muted)] mb-6">
                Попробуйте изменить запрос или сбросить фильтры
              </p>
              {(searchQuery || selectedCategory !== null) && (
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}
                  className="btn-secondary"
                >
                  Сбросить фильтры
                </button>
              )}
            </div>
          )}

          {/* Product grid */}
          {!loading && filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
