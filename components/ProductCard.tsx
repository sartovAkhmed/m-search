'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { Product } from '@/types';
import BuyButton from './BuyButton';

interface ProductCardProps {
  product: Product;
  onBuySuccess?: () => void;
}

export default function ProductCard({ product, onBuySuccess }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const formattedPrice =
    product.price !== null && product.price !== undefined
      ? `${product.price.toLocaleString('ru-RU')} сом`
      : 'Цена не указана';

  return (
    <article className="card overflow-hidden flex flex-col group fade-in">
      {/* Product image */}
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden">
        <div className="aspect-[4/3] relative bg-slate-100">
          {!imgError && product.mainPhoto ? (
            <Image
              src={product.mainPhoto}
              alt={product.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImgError(true)}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="img-placeholder w-full h-full">
              <svg width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M4 20h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Category badges overlay */}
        {product.categories.length > 0 && (
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[80%]">
            {product.categories.slice(0, 2).map((cat) => (
              <span key={cat.id} className="badge text-xs shadow-sm backdrop-blur-sm">
                {cat.name}
              </span>
            ))}
          </div>
        )}
      </Link>

      {/* Card body */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <Link href={`/products/${product.id}`} className="group/title">
          <h3 className="font-bold text-[var(--color-text)] text-base leading-snug line-clamp-2 group-hover/title:text-[var(--color-primary)] transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="text-sm text-[var(--color-text-muted)] line-clamp-2 flex-1 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-2 gap-2">
          <span className="price-tag">{formattedPrice}</span>
          <BuyButton product={product} onSuccess={onBuySuccess} compact />
        </div>
      </div>
    </article>
  );
}
