'use client';

import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getProduct } from '@/lib/products';
import BuyButton from '@/components/BuyButton';
import { PageLoader } from '@/components/LoadingSpinner';
import type { Product } from '@/types';

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // In Next.js 15, params is a Promise
  const { id } = use(params);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePhoto, setActivePhoto] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProduct(Number(id))
      .then((p) => { setProduct(p); setActivePhoto(0); })
      .catch(() => setError('Товар не найден или произошла ошибка'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-container"><PageLoader /></div>;

  if (error || !product) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="var(--color-error)" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75M12 16.5h.007M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">Товар не найден</h1>
        <p className="text-[var(--color-text-muted)] mb-6">{error}</p>
        <Link href="/" className="btn-primary">← На главную</Link>
      </div>
    );
  }

  // All photos: main + auxiliary
  const allPhotos = [
    product.mainPhoto,
    ...(Array.isArray(product.auxiliaryPhotos) ? product.auxiliaryPhotos.filter(Boolean) : []),
  ];

  const currentPhoto = allPhotos[activePhoto];

  return (
    <div className="page-container">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-[var(--color-text-muted)] mb-8" aria-label="Навигация">
        <Link href="/" className="hover:text-[var(--color-primary)] transition-colors font-medium">
          Каталог
        </Link>
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className="opacity-40">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="text-[var(--color-text)] font-semibold truncate max-w-[200px]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div className="space-y-3">
          {/* Main image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-[var(--color-border)]">
            {!imgError && currentPhoto ? (
              <Image
                src={currentPhoto}
                alt={product.title}
                fill
                className="object-cover"
                onError={() => setImgError(true)}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="img-placeholder w-full h-full">
                <svg width="60" height="60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M4 20h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {allPhotos.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {allPhotos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => { setActivePhoto(idx); setImgError(false); }}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                    activePhoto === idx
                      ? 'border-[var(--color-primary)] scale-105'
                      : 'border-transparent hover:border-slate-300'
                  }`}
                >
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt={`Фото ${idx + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="img-placeholder w-full h-full" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col gap-5">
          {/* Categories */}
          {product.categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.categories.map((cat) => (
                <span key={cat.id} className="badge">{cat.name}</span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl font-extrabold text-[var(--color-text)] leading-tight tracking-tight">
            {product.title}
          </h1>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-3xl font-extrabold text-[var(--color-accent)]">
              {product.price !== null && product.price !== undefined
                ? `${product.price.toLocaleString('ru-RU')} сом`
                : 'Цена не указана'}
            </span>
          </div>

          {/* Divider */}
          <div className="h-px bg-[var(--color-border)]" />

          {/* Description */}
          <div>
            <h2 className="font-bold text-[var(--color-text)] mb-2 text-base">Описание</h2>
            <p className="text-[var(--color-text-muted)] leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {/* Buy button */}
          <div className="pt-2">
            <BuyButton product={product} />
          </div>

          {/* Product meta */}
          <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-[var(--color-border)] space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-muted)]">ID товара</span>
              <span className="font-semibold text-[var(--color-text)]">#{product.id}</span>
            </div>
            {product.categories.length > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-text-muted)]">Категории</span>
                <span className="font-semibold text-[var(--color-text)]">
                  {product.categories.map((c) => c.name).join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
