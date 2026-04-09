'use client';

import { useState, useEffect } from 'react';
import { getOrderHistory } from '@/lib/orders';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { PageLoader } from '@/components/LoadingSpinner';

// The API doesn't define an order schema, so we use a generic type
type Order = Record<string, unknown>;

export default function OrderHistoryPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?from=/orders/history');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    getOrderHistory()
      .then((data) => setOrders(data as Order[]))
      .catch(() => setError('Не удалось загрузить историю заказов'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (authLoading) return <div className="page-container"><PageLoader /></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="page-container max-w-3xl">
      <div className="mb-8">
        <h1 className="section-title">История заказов</h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          Все ваши оформленные заказы
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 rounded-xl border border-red-100 text-[var(--color-error)] text-sm font-medium mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <PageLoader />
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
            <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-[var(--color-text)] mb-2">Нет заказов</h3>
          <p className="text-[var(--color-text-muted)] mb-6">Вы ещё ничего не заказали</p>
          <a href="/" className="btn-primary">Перейти в каталог</a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, idx) => (
            <div key={idx} className="card p-5 fade-in">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  {Object.entries(order).map(([key, val]) => (
                    <div key={key} className="flex gap-3 text-sm">
                      <span className="text-[var(--color-text-muted)] capitalize min-w-[80px]">{key}:</span>
                      <span className="font-medium text-[var(--color-text)]">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val ?? '—')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="badge shrink-0">Заказ #{idx + 1}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
