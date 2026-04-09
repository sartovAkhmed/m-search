// Reusable loading spinner component

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'w-4 h-4 border-2',
  md: 'w-7 h-7 border-[3px]',
  lg: 'w-12 h-12 border-4',
};

export default function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  return (
    <div
      className={`${sizes[size]} rounded-full border-[var(--color-primary)] border-t-transparent animate-spin ${className}`}
      role="status"
      aria-label="Загрузка..."
    />
  );
}

// Product card skeleton for loading state
export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton w-full aspect-[4/3]" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-1/2" />
        <div className="flex justify-between items-center mt-4">
          <div className="skeleton h-5 w-20" />
          <div className="skeleton h-9 w-24 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// Full-page loading overlay
export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[var(--color-text-muted)] font-medium">Загрузка...</p>
      </div>
    </div>
  );
}
