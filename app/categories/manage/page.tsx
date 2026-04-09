'use client';

import { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '@/lib/categories';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/useToast';
import { PageLoader } from '@/components/LoadingSpinner';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { Category } from '@/types';

export default function CategoriesManagePage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { showToast, ToastContainer } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New category form
  const [newName, setNewName] = useState('');
  const [addingNew, setAddingNew] = useState(false);
  const [newError, setNewError] = useState('');

  // Edit state: id → edited name
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  // Delete state
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?from=/categories/manage');
    }
  }, [authLoading, isAuthenticated, router]);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await getCategories());
    } catch {
      setError('Не удалось загрузить категории');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newName.trim().length < 2) {
      setNewError('Минимум 2 символа');
      return;
    }
    setAddingNew(true);
    setNewError('');
    try {
      const created = await createCategory({ name: newName.trim() });
      setCategories((prev) => [...prev, created]);
      setNewName('');
      showToast('Категория создана', 'success');
    } catch {
      setNewError('Ошибка при создании категории');
    } finally {
      setAddingNew(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (id: number) => {
    if (!editName.trim() || editName.trim().length < 2) return;
    setSavingId(id);
    try {
      const updated = await updateCategory(id, { name: editName.trim() });
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
      showToast('Категория обновлена', 'success');
    } catch {
      showToast('Ошибка при обновлении категории', 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    setConfirmDeleteId(null);
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Категория удалена', 'success');
    } catch {
      showToast('Не удалось удалить категорию (возможно, она используется)', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading) return <div className="page-container"><PageLoader /></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="page-container max-w-3xl">
      {ToastContainer}

      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title">Управление категориями</h1>
        <p className="text-[var(--color-text-muted)] text-sm mt-1">
          Добавляйте, редактируйте и удаляйте категории товаров
        </p>
      </div>

      {/* Add new category */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold text-[var(--color-text)] mb-4 flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-primary-light)] flex items-center justify-center">
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="var(--color-primary)" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          Добавить категорию
        </h2>
        <form onSubmit={handleAdd} className="flex gap-3">
          <div className="flex-1">
            <input
              id="new-category-name"
              type="text"
              value={newName}
              onChange={(e) => { setNewName(e.target.value); setNewError(''); }}
              className={`input ${newError ? 'error' : ''}`}
              placeholder="Название категории..."
              disabled={addingNew}
            />
            {newError && <p className="error-text">{newError}</p>}
          </div>
          <button
            type="submit"
            id="add-category-btn"
            className="btn-primary shrink-0"
            disabled={addingNew || !newName.trim()}
          >
            {addingNew ? <LoadingSpinner size="sm" /> : 'Создать'}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100 mb-6">
          <p className="text-sm font-medium text-[var(--color-error)] flex-1">{error}</p>
          <button onClick={fetchCategories} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">
            Повторить
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <PageLoader />
      ) : categories.length === 0 ? (
        <div className="text-center py-16 text-[var(--color-text-muted)]">
          <svg className="mx-auto mb-3" width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6z" />
          </svg>
          <p className="font-medium">Нет категорий</p>
          <p className="text-sm mt-1">Создайте первую категорию выше</p>
        </div>
      ) : (
        /* Category list */
        <div className="card overflow-hidden">
          <div className="divide-y divide-[var(--color-border)]">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                {/* Category icon */}
                <div className="w-8 h-8 rounded-lg bg-[var(--color-primary-light)] flex items-center justify-center shrink-0">
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="var(--color-primary)" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
                  </svg>
                </div>

                {/* Name / Edit input */}
                {editingId === cat.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      id={`edit-category-${cat.id}`}
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="input flex-1 text-sm py-1.5"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(cat.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                      disabled={savingId === cat.id}
                    />
                    <button
                      onClick={() => handleSaveEdit(cat.id)}
                      className="btn-primary text-xs py-1.5 px-3"
                      disabled={savingId === cat.id || editName.trim().length < 2}
                    >
                      {savingId === cat.id ? <LoadingSpinner size="sm" /> : 'Сохранить'}
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-secondary text-xs py-1.5 px-2"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="flex-1 font-medium text-[var(--color-text)]">{cat.name}</span>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        id={`edit-category-btn-${cat.id}`}
                        onClick={() => startEdit(cat)}
                        className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors"
                        title="Редактировать"
                      >
                        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                        </svg>
                      </button>

                      {confirmDeleteId === cat.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--color-error)] font-medium">Удалить?</span>
                          <button
                            onClick={() => handleDelete(cat.id)}
                            className="btn-danger text-xs py-1 px-2.5"
                            disabled={deletingId === cat.id}
                          >
                            {deletingId === cat.id ? <LoadingSpinner size="sm" /> : 'Да'}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="btn-secondary text-xs py-1 px-2"
                          >
                            Нет
                          </button>
                        </div>
                      ) : (
                        <button
                          id={`delete-category-btn-${cat.id}`}
                          onClick={() => { setConfirmDeleteId(cat.id); setEditingId(null); }}
                          className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-error)] hover:bg-red-50 transition-colors"
                          title="Удалить"
                          disabled={deletingId === cat.id}
                        >
                          {deletingId === cat.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          )}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Count footer */}
          <div className="px-5 py-3 bg-slate-50 border-t border-[var(--color-border)]">
            <p className="text-xs text-[var(--color-text-muted)]">
              Всего категорий: <span className="font-semibold text-[var(--color-text)]">{categories.length}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
