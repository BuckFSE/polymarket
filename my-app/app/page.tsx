'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BarChart3, TrendingUp, Users, Zap } from 'lucide-react';

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [activeDemoStep, setActiveDemoStep] = useState(0);
  const demoSteps = [
    {
      title: '1) Sign up in under a minute',
      description: 'Create your account with email, choose a password, and finish onboarding.',
      cta: 'Go to Sign Up',
      href: '/auth/signup',
    },
    {
      title: '2) Connect your wallet',
      description: 'Attach your wallet to fund bets and receive payouts securely on-chain.',
      cta: 'Open Profile Wallet',
      href: '/profile',
    },
    {
      title: '3) Pick a live matchup',
      description: 'Browse active creator 1v1 games and compare real-time odds and pool size.',
      cta: 'Browse Matches',
      href: '/matches',
    },
    {
      title: '4) Place your bet and track results',
      description: 'Choose your player, submit your stake, and monitor outcomes from your profile.',
      cta: 'View Profile Activity',
      href: '/profile',
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="hover:text-orange-500 transition">How it works</a>
            <a href="#matches" className="hover:text-orange-500 transition">Matches</a>
            <a href="#creators" className="hover:text-orange-500 transition">For Creators</a>
            <Link href="/profile" className="hover:text-orange-500 transition">Profile</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
              Sign In
            </Link>
            <Link href="/auth/signup" className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Bet on 1v1 Basketball
              <span className="text-orange-500"> Live</span>
            </h1>
            <p className="text-xl text-gray-400">
              Put your money where your mouth is. Bet on creator matchups with USDC. Instant payouts. Zero friction.
            </p>
            <div className="flex gap-4 pt-4">
              <Link href="/auth/signup" className="px-8 py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold transition">
                Start Betting
              </Link>
              <Link
                href="/buy-crypto"
                className="px-8 py-3 border border-orange-500/60 rounded-lg hover:border-orange-400 transition font-semibold"
              >
                Buy Crypto
              </Link>
              <button
                onClick={() => {
                  setActiveDemoStep(0);
                  setIsDemoOpen(true);
                }}
                className="px-8 py-3 border border-white/20 rounded-lg hover:border-orange-500 transition cursor-pointer"
              >
                Watch Demo
              </button>
            </div>
            <div className="flex gap-8 pt-8 text-sm text-gray-400">
              <div>
                <div className="font-bold text-white">$0 Fees</div>
                <div>on your first bet</div>
              </div>
              <div>
                <div className="font-bold text-white">Instant</div>
                <div>crypto payouts</div>
              </div>
              <div>
                <div className="font-bold text-white">24/7</div>
                <div>withdrawals</div>
              </div>
            </div>
          </div>
          
          {/* Hero Image / Live Match Card */}
          <div className="relative">
            <div className="bg-linear-to-br from-orange-500/20 to-purple-500/20 rounded-2xl p-1 border border-white/10">
              <div className="bg-black rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-red-500/20 text-red-300 text-xs font-semibold rounded-full">LIVE NOW</span>
                  <span className="text-sm text-gray-400">Match #42</span>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-bold text-lg">Trae 1v1</div>
                      <div className="text-sm text-gray-400">@traeyoung</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-500">1.85x</div>
                      <div className="text-xs text-gray-400">odds</div>
                    </div>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-orange-500"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-bold text-lg">JBalvin Hoops</div>
                      <div className="text-sm text-gray-400">@balvinhoops</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-400">2.05x</div>
                      <div className="text-xs text-gray-400">odds</div>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="text-sm text-gray-400 mb-2">Pool Size</div>
                  <div className="text-2xl font-bold">$12,450 USDC</div>
                </div>
                <button className="w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold transition cursor-pointer">
                  Place Bet
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isDemoOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 px-4">
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-zinc-950 p-6">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold">How HoopBet Works</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Interactive walkthrough of the full user flow.
                </p>
              </div>
              <button
                onClick={() => setIsDemoOpen(false)}
                className="cursor-pointer rounded-lg border border-white/20 px-3 py-1 text-sm hover:border-orange-500"
              >
                Close
              </button>
            </div>
            <div className="mb-6 rounded-xl border border-white/10 bg-black p-5">
              <div className="mb-4 flex flex-wrap gap-2">
                {demoSteps.map((step, index) => (
                  <button
                    key={step.title}
                    onClick={() => setActiveDemoStep(index)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                      activeDemoStep === index
                        ? 'bg-orange-500 text-white'
                        : 'border border-white/20 text-gray-300 hover:border-orange-500'
                    }`}
                  >
                    Step {index + 1}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <p className="text-lg font-semibold">{demoSteps[activeDemoStep].title}</p>
                <p className="text-sm text-gray-400">{demoSteps[activeDemoStep].description}</p>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={demoSteps[activeDemoStep].href}
                className="rounded-lg bg-orange-500 px-5 py-3 text-center font-semibold transition hover:bg-orange-600"
              >
                {demoSteps[activeDemoStep].cta}
              </Link>
              <button
                onClick={() => setActiveDemoStep((prev) => (prev + 1) % demoSteps.length)}
                className="cursor-pointer rounded-lg border border-white/20 px-5 py-3 font-semibold transition hover:border-orange-500"
              >
                Next Step
              </button>
              <button
                onClick={() => setIsDemoOpen(false)}
                className="cursor-pointer rounded-lg border border-white/20 px-5 py-3 font-semibold transition hover:border-orange-500"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white/5 border-y border-white/10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold mb-16 text-center">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Users, title: 'Connect Wallet', desc: 'Sign up with email, get instant crypto wallet' },
              { icon: TrendingUp, title: 'Pick a Match', desc: 'Choose a 1v1 game and your favorite player' },
              { icon: Zap, title: 'Place Your Bet', desc: 'Bet $5–$500 at live-updating odds' },
              { icon: BarChart3, title: 'Collect Winnings', desc: 'Instant USDC payout when match ends' },
            ].map((step, i) => (
              <div key={i} className="space-y-4">
                <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <step.icon className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="font-bold text-lg">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Matches */}
      <section id="matches" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold mb-12">Active Matches</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { p1: 'Trae 1v1', p2: 'JBalvin Hoops', pool: '$12,450', status: 'live' },
              { p1: 'King Buckets', p2: 'Hooper Elite', pool: '$8,900', status: 'betting_open' },
              { p1: 'StreetBall King', p2: 'NYC Runner', pool: '$5,200', status: 'upcoming' },
            ].map((match, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-orange-500/50 transition cursor-pointer group">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    match.status === 'live' ? 'bg-red-500/20 text-red-300' :
                    match.status === 'betting_open' ? 'bg-green-500/20 text-green-300' :
                    'bg-blue-500/20 text-blue-300'
                  }`}>
                    {match.status === 'live' ? 'LIVE' : match.status === 'betting_open' ? 'OPEN' : 'SOON'}
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{match.p1}</span>
                    <span className="text-sm text-gray-400">1.85x</span>
                  </div>
                  <div className="h-1 bg-white/10 rounded-full"></div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">{match.p2}</span>
                    <span className="text-sm text-gray-400">2.05x</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="text-sm text-gray-400 mb-2">Pool Size</div>
                  <div className="text-lg font-bold text-orange-500">{match.pool}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/matches" className="px-8 py-3 border border-white/20 rounded-lg hover:border-orange-500 transition font-semibold">
              View All Matches →
            </Link>
          </div>
        </div>
      </section>

      {/* For Creators CTA */}
      <section id="creators" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-orange-500/10 to-purple-500/10 border-y border-white/10">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Are You a Creator?</h2>
          <p className="text-xl text-gray-400">
            Turn your matchups into a new revenue stream. Get 1.5% of every bet placed on your game.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/creator/signup" className="px-8 py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold transition cursor-pointer">
              Become a Creator
            </Link>
            <Link href="/creator/signup" className="px-8 py-3 border border-white/20 rounded-lg hover:border-orange-500 transition cursor-pointer">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-6 h-6 text-orange-500" />
              <span className="font-bold">HoopBet</span>
            </div>
            <p className="text-sm text-gray-400">Bet on 1v1 basketball. Instantly. On-chain.</p>
          </div>
          {[
            { title: 'Product', links: ['How it works', 'Matches', 'Creators'] },
            { title: 'Legal', links: ['Terms', 'Privacy', 'Compliance'] },
            { title: 'Support', links: ['Help', 'Contact', 'Discord'] },
          ].map((col, i) => (
            <div key={i}>
              <h3 className="font-semibold mb-4">{col.title}</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                {col.links.map((link, j) => (
                  <li key={j}><a href="#" className="hover:text-white transition">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2026 HoopBet. All rights reserved. This is a prediction market for entertainment purposes.</p>
        </div>
      </footer>
    </div>
  );
}