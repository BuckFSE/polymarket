'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

const ADMIN_AUTH_STORAGE_KEY = 'hoopbet-admin-auth';
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE;

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
    setIsAuthorized(stored === 'true');
    setIsReady(true);
  }, []);

  const unlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode !== ADMIN_PASSCODE) {
      setError('Invalid passcode.');
      return;
    }
    localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, 'true');
    setIsAuthorized(true);
    setError('');
  };

  if (!isReady) return null;

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <form
          onSubmit={unlockAdmin}
          className="w-full max-w-md bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-500" />
            <h1 className="text-2xl font-bold">Admin Access</h1>
          </div>
          <p className="text-sm text-gray-400">
            Enter passcode to access admin tools.
          </p>
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter admin passcode"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold px-5 py-3"
          >
            Unlock Admin
          </button>
          <p className="text-xs text-gray-500">
            Demo passcode: <span className="text-gray-300">hoopbet-admin</span>
          </p>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
