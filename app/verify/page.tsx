'use client';

import { useState, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { verifyEmail } from '@/lib/auth';
import LoadingSpinner from '@/components/LoadingSpinner';

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') ?? '';

  // 6 separate digit inputs for better UX
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const code = digits.join('');

  const handleDigitChange = (index: number, value: string) => {
    // Accept only single digit
    const digit = value.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    setError('');

    // Auto-focus next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newDigits = [...digits];
    pasted.split('').forEach((ch, i) => { newDigits[i] = ch; });
    setDigits(newDigits);
    // Focus last filled or next empty
    const nextEmpty = newDigits.findIndex((d) => !d);
    inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) {
      setError('Введите все 6 цифр кода');
      return;
    }
    if (!email) {
      setError('Email не передан. Вернитесь к регистрации.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await verifyEmail({ email, code });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(msg ?? 'Неверный код. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card p-8 fade-in">
          {success ? (
            /* Success state */
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="var(--color-success)" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--color-text)] mb-2">Email подтверждён!</h2>
              <p className="text-[var(--color-text-muted)]">Перенаправляем на страницу входа...</p>
            </div>
          ) : (
            <>
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-[var(--color-primary-light)] flex items-center justify-center mx-auto mb-6">
                <svg width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="var(--color-primary)" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
              </div>

              <h1 className="text-2xl font-extrabold text-center text-[var(--color-text)] mb-1">
                Подтверждение email
              </h1>
              {email && (
                <p className="text-center text-sm text-[var(--color-text-muted)] mb-2">
                  Код отправлен на <span className="font-semibold text-[var(--color-text)]">{email}</span>
                </p>
              )}
              <p className="text-center text-sm text-[var(--color-text-muted)] mb-7">
                Введите 6-значный код из письма
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* 6-digit code input */}
                <div onPaste={handlePaste} className="flex gap-2 justify-center">
                  {digits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => { inputRefs.current[i] = el; }}
                      id={`verify-digit-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className={`w-12 h-14 text-center text-xl font-bold border-2 rounded-xl outline-none transition-all
                        ${error ? 'border-[var(--color-error)] bg-red-50' : digit ? 'border-[var(--color-primary)] bg-[var(--color-primary-light)]' : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/50'}
                        focus:border-[var(--color-primary)] focus:shadow-[0_0_0_3px_rgb(79_70_229/0.12)]`}
                      disabled={loading}
                    />
                  ))}
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl border border-red-100 text-[var(--color-error)] text-sm font-medium">
                    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75M12 16.5h.007M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  id="verify-submit"
                  className="btn-primary w-full py-3 text-base"
                  disabled={loading || code.length < 6}
                >
                  {loading ? <><LoadingSpinner size="sm" /> Проверяем...</> : 'Подтвердить'}
                </button>
              </form>

              <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
                <Link href="/register" className="text-[var(--color-primary)] font-semibold hover:underline">
                  ← Назад к регистрации
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><LoadingSpinner /></div>}>
      <VerifyContent />
    </Suspense>
  );
}
