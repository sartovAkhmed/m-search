'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { createOrder } from '@/lib/orders';
import { useToast } from './useToast';
import LoadingSpinner from './LoadingSpinner';
import type { Product } from '@/types';

interface BuyButtonProps {
  product: Product;
  compact?: boolean;
  onSuccess?: () => void;
}

export default function BuyButton({ product, compact = false, onSuccess }: BuyButtonProps) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast, ToastContainer } = useToast();

  const [showModal, setShowModal] = useState(false);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBuyClick = () => {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      router.push(`/login?from=/products/${product.id}`);
      return;
    }
    setShowModal(true);
    setAddress('');
    setError('');
  };

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Введите адрес доставки');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await createOrder({ address: address.trim(), productIds: [product.id] });
      setShowModal(false);
      showToast('🎉 Покупка успешно оформлена!', 'success');
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(msg ?? 'Ошибка при оформлении заказа. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {ToastContainer}

      <button
        onClick={handleBuyClick}
        id={`buy-btn-${product.id}`}
        className={compact ? 'btn-accent text-sm py-2 px-3' : 'btn-accent w-full py-3 text-base'}
      >
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        {compact ? 'Купить' : 'Купить сейчас'}
      </button>

      {/* Order Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            {/* Modal header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text)]">Оформление заказа</h2>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">
                  Укажите адрес доставки для товара
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-[var(--color-text-muted)]"
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Product info */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-6 border border-[var(--color-border)]">
              <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                {product.mainPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.mainPhoto} alt={product.title} className="w-full h-full object-cover" />
                ) : (
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-[var(--color-text)] truncate">{product.title}</p>
                <p className="text-sm text-[var(--color-accent)] font-bold">
                  {product.price !== null && product.price !== undefined
                    ? `${product.price.toLocaleString('ru-RU')} сом`
                    : 'Цена не указана'}
                </p>
              </div>
            </div>

            {/* Address form */}
            <form onSubmit={handleOrder} className="space-y-4">
              <div>
                <label htmlFor="delivery-address" className="label">
                  Адрес доставки *
                </label>
                <textarea
                  id="delivery-address"
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setError(''); }}
                  className={`input min-h-[80px] resize-none ${error ? 'error' : ''}`}
                  placeholder="г. Алматы, ул. Абая 123, кв. 45"
                  disabled={loading}
                />
                {error && <p className="error-text">{error}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                  disabled={loading}
                >
                  Отмена
                </button>
                <button type="submit" className="btn-accent flex-1" disabled={loading}>
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Оформляем...
                    </>
                  ) : (
                    'Подтвердить заказ'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
