'use client';

import Link from 'next/link';
import { BarChart3, Trophy, Users, DollarSign } from 'lucide-react';

export default function CreatorSignupPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </Link>
          <Link href="/matches" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
            View Matches
          </Link>
        </div>
      </nav>

      <main className="pt-28 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
          <h1 className="text-4xl font-bold mb-3">Creator Program</h1>
          <p className="text-gray-400 mb-8">
            Run your own 1v1 matchups, grow your audience, and earn a share of betting volume.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <div className="rounded-xl border border-white/10 p-4 bg-white/5">
              <Users className="w-5 h-5 text-orange-500 mb-2" />
              <p className="font-semibold">Grow your community</p>
              <p className="text-xs text-gray-400 mt-1">Turn viewers into participants.</p>
            </div>
            <div className="rounded-xl border border-white/10 p-4 bg-white/5">
              <DollarSign className="w-5 h-5 text-orange-500 mb-2" />
              <p className="font-semibold">Earn platform revenue</p>
              <p className="text-xs text-gray-400 mt-1">Receive a creator share per matchup.</p>
            </div>
            <div className="rounded-xl border border-white/10 p-4 bg-white/5">
              <Trophy className="w-5 h-5 text-orange-500 mb-2" />
              <p className="font-semibold">Host premium events</p>
              <p className="text-xs text-gray-400 mt-1">Schedule high-stakes showcases.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/auth/signup" className="px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold text-center">
              Apply as Creator
            </Link>
            <Link href="/admin" className="px-6 py-3 rounded-lg border border-white/20 hover:border-orange-500 transition font-semibold text-center">
              Manage Matchups
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
