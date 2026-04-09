'use client';

import { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '@/lib/products';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { useToast } from '@/components/useToast';
import { PageLoader } from '@/components/LoadingSpinner';
import LoadingSpinner from '@/components/LoadingSpinner';
import Image from 'next/image';
import type { Product } from '@/types';

export default function ProductsManagePage() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { showToast, ToastContainer } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?from=/products/manage');
    }
  }, [authLoading, isAuthenticated, router]);

  const fetchProducts = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const all = await getProducts();
      // Show only products owned by current user
      const mine = user?.id
        ? all.filter((p) => p.ownerId === user.id)
        : all;
      setProducts(mine);
    } catch {
      setError('Не удалось загрузить товары');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    setConfirmDeleteId(null);
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Товар удалён', 'success');
    } catch (err: unknown) {
      const status =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { status?: number } }).response?.status
          : undefined;
      if (status === 403) {
        showToast('Нет прав для удаления этого товара', 'error');
      } else {
        showToast('Ошибка при удалении товара', 'error');
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading) return <div className="page-container"><PageLoader /></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="page-container">
      {ToastContainer}

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">Мои товары</h1>
          <p className="text-[var(--color-text-muted)] text-sm mt-1">
            Управление вашими товарами на маркетплейсе
          </p>
        </div>
        <button
          id="add-product-btn"
          onClick={() => { setEditingProduct(null); setShowForm(true); }}
          className="btn-primary shrink-0"
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Добавить товар
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100 mb-6">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="var(--color-error)" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75M12 16.5h.007M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm font-medium text-[var(--color-error)]">{error}</p>
          <button onClick={fetchProducts} className="ml-auto text-sm font-semibold text-[var(--color-primary)] hover:underline">
            Повторить
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <PageLoader />
      ) : products.length === 0 ? (
        /* Empty state */
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-5">
            <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-[var(--color-text)] mb-2">Нет товаров</h3>
          <p className="text-[var(--color-text-muted)] mb-6">Добавьте первый товар в ваш магазин</p>
          <button
            onClick={() => { setEditingProduct(null); setShowForm(true); }}
            className="btn-primary"
          >
            Добавить первый товар
          </button>
        </div>
      ) : (
        /* Products table */
        <div className="space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              {/* Thumbnail */}
              <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                {product.mainPhoto ? (
                  <Image
                    src={product.mainPhoto}
                    alt={product.title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="img-placeholder w-full h-full">
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#94a3b8" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[var(--color-text)] truncate">{product.title}</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                  <span className="text-sm font-bold text-[var(--color-accent)]">
                    {product.price !== null && product.price !== undefined
                      ? `${product.price.toLocaleString('ru-RU')} сом`
                      : 'Цена не указана'}
                  </span>
                  {product.categories.length > 0 && (
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {product.categories.map((c) => c.name).join(', ')}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Edit */}
                <button
                  id={`edit-product-${product.id}`}
                  onClick={() => { setEditingProduct(product); setShowForm(true); }}
                  className="btn-secondary text-sm py-2 px-3"
                >
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                  </svg>
                  Изменить
                </button>

                {/* Delete — with confirmation */}
                {confirmDeleteId === product.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--color-error)] font-medium">Удалить?</span>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="btn-danger text-xs py-1.5 px-2.5"
                      disabled={deletingId === product.id}
                    >
                      {deletingId === product.id ? <LoadingSpinner size="sm" /> : 'Да'}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="btn-secondary text-xs py-1.5 px-2.5"
                    >
                      Нет
                    </button>
                  </div>
                ) : (
                  <button
                    id={`delete-product-${product.id}`}
                    onClick={() => setConfirmDeleteId(product.id)}
                    className="btn-danger text-sm py-2 px-3"
                    disabled={deletingId === product.id}
                  >
                    <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                    Удалить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product form modal */}
      {showForm && (
        <ProductForm
          product={editingProduct}
          onSuccess={(saved) => {
            setShowForm(false);
            if (editingProduct) {
              setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
              showToast('Товар обновлён', 'success');
            } else {
              setProducts((prev) => [saved, ...prev]);
              showToast('Товар добавлен', 'success');
            }
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
