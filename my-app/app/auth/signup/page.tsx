'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BarChart3, ArrowRight, Mail, Lock, User } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'password' | 'wallet'>('email');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) {
      setError('Email is required');
      return;
    }
    setError('');
    setStep('password');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.password || formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setStep('wallet');
  };

  const handleWalletConnect = async () => {
    setLoading(true);
    setError('');
    try {
      // TODO: Integrate with Privy wallet connection
      // For now, simulate the flow
      await new Promise(resolve => setTimeout(resolve, 1000));
      localStorage.setItem(
        'hoopbet-user',
        JSON.stringify({
          email: formData.email,
          username: formData.username || formData.email.split('@')[0],
          memberSince: new Date().toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
          }),
        })
      );
      router.push('/auth/kyc');
    } catch (err) {
      setError('Failed to connect wallet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Get Started</h1>
          <p className="text-gray-400">Join the action in 3 minutes</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 flex gap-2">
          {(['email', 'password', 'wallet'] as const).map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${
                (['email', 'password', 'wallet'].indexOf(step) >= i)
                  ? 'bg-orange-500'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        {/* Email Step */}
        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="buckhoops"
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
                />
              </div>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-center text-sm text-gray-400">
              Already have an account? <Link href="/auth/login" className="text-orange-500 hover:underline">Sign In</Link>
            </p>
          </form>
        )}

        {/* Password Step */}
        {step === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Create Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Must be at least 8 characters with a mix of letters and numbers</p>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirm password"
                  className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
                />
              </div>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('email')}
                className="cursor-pointer flex-1 py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition"
              >
                Back
              </button>
              <button
                type="submit"
                className="cursor-pointer flex-1 py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold flex items-center justify-center gap-2 transition"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* Wallet Step */}
        {step === 'wallet' && (
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-lg p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mx-auto">
                <User className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h2 className="font-semibold mb-1">Connect Your Wallet</h2>
                <p className="text-sm text-gray-400">We'll create a secure wallet for your USDC bets</p>
              </div>
            </div>
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button
              onClick={handleWalletConnect}
              disabled={loading}
              className="cursor-pointerw-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition"
            >
              {loading ? 'Connecting...' : 'Connect Wallet'}
            </button>
            <button
              type="button"
              onClick={() => setStep('password')}
              className="cursor-pointer w-full py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition"
            >
              Back
            </button>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-gray-500 text-center mt-8">
          By signing up, you agree to our{' '}
          <a href="#" className="text-orange-500 hover:underline">Terms of Service</a> and{' '}
          <a href="#" className="text-orange-500 hover:underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}