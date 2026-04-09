'use client';

import type { Category } from '@/types';

interface CategoryFilterProps {
  categories: Category[];
  selected: number | null;
  onChange: (id: number | null) => void;
}

export default function CategoryFilter({ categories, selected, onChange }: CategoryFilterProps) {
  if (categories.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Фильтр по категориям">
      {/* "All" chip */}
      <button
        id="category-filter-all"
        onClick={() => onChange(null)}
        className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-150 ${
          selected === null
            ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm'
            : 'bg-white text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
        }`}
      >
        Все
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          id={`category-filter-${cat.id}`}
          onClick={() => onChange(cat.id === selected ? null : cat.id)}
          className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-150 ${
            selected === cat.id
              ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm'
              : 'bg-white text-[var(--color-text-muted)] border-[var(--color-border)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
