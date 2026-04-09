'use client';

import { useState, useCallback } from 'react';
import Toast, { ToastType } from './Toast';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

let nextId = 0;

/**
 * Hook that returns a showToast function and a ToastContainer component.
 * Usage:
 *   const { showToast, ToastContainer } = useToast();
 */
export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++nextId;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const ToastContainer = (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast
            message={t.message}
            type={t.type}
            onClose={() => removeToast(t.id)}
          />
        </div>
      ))}
    </div>
  );

  return { showToast, ToastContainer };
}
