'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function BuyCryptoPage() {
  const searchParams = useSearchParams();
  const [amountUsd, setAmountUsd] = useState('50');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const statusMessage = useMemo(() => {
    const status = searchParams.get('status');
    if (status === 'success') return 'Payment completed successfully.';
    if (status === 'cancelled') return 'Checkout was cancelled.';
    return '';
  }, [searchParams]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const stored = localStorage.getItem('hoopbet-user');
      let userEmail: string | undefined;
      if (stored) {
        const parsed = JSON.parse(stored) as { email?: string };
        userEmail = parsed.email;
      }

      const response = await fetch('/api/payments/coinbase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountUsd: Number(amountUsd),
          name: 'HoopBet Crypto Top Up',
          description: 'USD to crypto checkout for betting balance.',
          userEmail,
        }),
      });

      const data = (await response.json()) as { checkoutUrl?: string; error?: string };
      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || 'Unable to create payment session.');
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-4 py-16">
      <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
        <h1 className="text-2xl font-bold">Buy Crypto With USD</h1>
        <p className="text-sm text-gray-300">
          Enter an amount in USD. Checkout supports instant conversion and payment using
          supported cryptocurrencies.
        </p>

        {statusMessage && (
          <p className="rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-green-400">
            {statusMessage}
          </p>
        )}

        <form onSubmit={handleCheckout} className="space-y-4">
          <label className="block text-sm">
            USD Amount
            <input
              type="number"
              min="1"
              step="0.01"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/20 bg-black px-3 py-2 text-white focus:border-orange-500 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {isLoading ? 'Creating checkout...' : 'Continue to Crypto Checkout'}
          </button>
        </form>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Link href="/" className="inline-block text-sm text-orange-400 hover:text-orange-300">
          Back to home
        </Link>
      </div>
    </div>
  );
}
