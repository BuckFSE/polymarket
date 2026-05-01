'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BarChart3, ArrowRight, Mail, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // TODO: Integrate with backend auth
      if (!formData.email || !formData.password) {
        setError('Email and password are required');
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      localStorage.setItem(
        'hoopbet-user',
        JSON.stringify({
          email: formData.email,
          username: formData.email.split('@')[0],
        })
      );
      router.push('/matches');
    } catch (err) {
      setError('Invalid email or password');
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
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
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

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold">Password</label>
              <Link href="/auth/forgot-password" className="text-xs text-orange-500 hover:underline">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold flex items-center justify-center gap-2 transition mt-6 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>

          {/* Signup Link */}
          <p className="text-center text-sm text-gray-400">
            Don't have an account? <Link href="/auth/signup" className="text-orange-500 hover:underline">Sign Up</Link>
          </p>
        </form>

        {/* Divider */}
        <div className="my-8 flex items-center gap-4">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-gray-500">OR</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Social Login */}
        <button className="w-full py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition mb-3 cursor-pointer">
          Continue with Google
        </button>
        <button className="w-full py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition">
          Continue with Twitter
        </button>

        {/* Disclaimer */}
        <p className="text-xs text-gray-500 text-center mt-8">
          By signing in, you agree to our{' '}
          <a href="#" className="text-orange-500 hover:underline">Terms of Service</a>
        </p>
      </div>
    </div>
  );
}