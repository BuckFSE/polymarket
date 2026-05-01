'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  UserCircle2,
  Wallet,
  Trophy,
  TrendingUp,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

interface RecentBet {
  id: string;
  match: string;
  pick: string;
  stake: number;
  odds: number;
  result: 'won' | 'lost' | 'pending';
  payout: number;
}

const defaultProfile = {
  name: 'Buck Hoops',
  handle: '@buckgetsbuckets',
  memberSince: 'March 2026',
  walletAddress: 'Not connected',
  balanceUsdc: 2435.5,
};

const stats = {
  totalBets: 42,
  winRate: 61.9,
  totalWagered: 8140,
  netProfit: 1320.75,
};

const recentBets: RecentBet[] = [
  {
    id: 'bet_1',
    match: 'Trae 1v1 vs JBalvin Hoops',
    pick: 'Trae 1v1',
    stake: 250,
    odds: 1.85,
    result: 'won',
    payout: 462.5,
  },
  {
    id: 'bet_2',
    match: 'King Buckets vs Hooper Elite',
    pick: 'Hooper Elite',
    stake: 180,
    odds: 1.98,
    result: 'pending',
    payout: 356.4,
  },
  {
    id: 'bet_3',
    match: 'StreetBall King vs NYC Runner',
    pick: 'StreetBall King',
    stake: 120,
    odds: 2.1,
    result: 'lost',
    payout: 0,
  },
];

function resultStyles(result: RecentBet['result']) {
  if (result === 'won') return 'bg-green-500/20 text-green-300 border-green-500/30';
  if (result === 'lost') return 'bg-red-500/20 text-red-300 border-red-500/30';
  return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
}

export default function ProfilePage() {
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();
  const [walletBalanceSol, setWalletBalanceSol] = useState<number | null>(null);
  const [profile] = useState(() => {
    if (typeof window === 'undefined') return defaultProfile;
    try {
      const stored = localStorage.getItem('hoopbet-user');
      if (!stored) return defaultProfile;
      const parsed = JSON.parse(stored) as {
        username?: string;
        email?: string;
        memberSince?: string;
      };
      const username = parsed.username || parsed.email?.split('@')[0] || 'hoopbetter';
      return {
        ...defaultProfile,
        name: username.replace(/^./, (char) => char.toUpperCase()),
        handle: `@${username.toLowerCase()}`,
        memberSince: parsed.memberSince || defaultProfile.memberSince,
      };
    } catch {
      return defaultProfile;
    }
  });
  const [depositTotalUsd, setDepositTotalUsd] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('hoopbet-user');
    if (!stored) return;

    const fetchDeposits = async () => {
      try {
        const parsed = JSON.parse(stored) as { email?: string };
        if (!parsed.email) return;
        const response = await fetch(
          `/api/payments/balance?email=${encodeURIComponent(parsed.email)}`,
        );
        if (!response.ok) return;
        const payload = (await response.json()) as { totalUsd?: number };
        if (typeof payload.totalUsd === 'number') {
          setDepositTotalUsd(payload.totalUsd);
        }
      } catch {
        // Keep base profile balance if payment history fails to load.
      }
    };

    void fetchDeposits();
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchWalletBalance = async () => {
      if (!publicKey) {
        setWalletBalanceSol(null);
        return;
      }

      try {
        const lamports = await connection.getBalance(publicKey);
        if (mounted) {
          setWalletBalanceSol(lamports / 1_000_000_000);
        }
      } catch {
        if (mounted) {
          setWalletBalanceSol(null);
        }
      }
    };

    void fetchWalletBalance();
    return () => {
      mounted = false;
    };
  }, [connection, publicKey]);

  const walletAddressDisplay = useMemo(() => {
    if (!publicKey) return profile.walletAddress;
    const key = publicKey.toBase58();
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  }, [profile.walletAddress, publicKey]);

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/matches" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
              Matches
            </Link>
            <Link href="/profile" className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold">
              Profile
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <UserCircle2 className="w-14 h-14 text-orange-500" />
              <div>
                <h1 className="text-3xl font-bold">{profile.name}</h1>
                <p className="text-gray-400">{profile.handle}</p>
                <p className="text-sm text-gray-500 mt-1">Member since {profile.memberSince}</p>
              </div>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <p className="text-sm text-gray-400">Wallet</p>
              <p className="font-semibold">{walletAddressDisplay}</p>
              <p className="text-sm text-gray-400">
                {connected && walletBalanceSol !== null
                  ? `${walletBalanceSol.toFixed(4)} SOL`
                  : 'Connect wallet to show live on-chain balance'}
              </p>
              <p className="text-2xl font-bold text-orange-500">
                ${(profile.balanceUsdc + depositTotalUsd).toLocaleString()} USDC
              </p>
              <WalletMultiButton className="!bg-orange-500 hover:!bg-orange-600 !rounded-lg !font-semibold !h-10" />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <Receipt className="w-4 h-4" />
              <span className="text-sm">Total Bets</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalBets}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <Trophy className="w-4 h-4" />
              <span className="text-sm">Win Rate</span>
            </div>
            <p className="text-2xl font-bold">{stats.winRate}%</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <Wallet className="w-4 h-4" />
              <span className="text-sm">Total Wagered</span>
            </div>
            <p className="text-2xl font-bold">${stats.totalWagered.toLocaleString()}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Net P/L</span>
            </div>
            <p className="text-2xl font-bold text-green-400">+${stats.netProfit.toLocaleString()}</p>
          </div>
        </section>

        <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold">Recent Bets</h2>
            <Link href="/matches" className="text-sm text-orange-400 hover:text-orange-300 transition">
              Place New Bet
            </Link>
          </div>
          <div className="divide-y divide-white/10">
            {recentBets.map((bet) => (
              <div key={bet.id} className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <p className="font-semibold">{bet.match}</p>
                  <p className="text-sm text-gray-400">
                    Picked <span className="text-white">{bet.pick}</span> at {bet.odds.toFixed(2)}x
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2 py-1 rounded border text-xs text-gray-300 border-white/20">
                    Stake ${bet.stake.toLocaleString()}
                  </span>
                  <span className={`px-2 py-1 rounded border text-xs font-semibold ${resultStyles(bet.result)}`}>
                    {bet.result.toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold flex items-center gap-1">
                    {bet.result === 'won' ? (
                      <ArrowUpRight className="w-4 h-4 text-green-400" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-red-400" />
                    )}
                    ${bet.payout.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid sm:grid-cols-3 gap-4">
          <button className="cursor-pointer px-5 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold">
            Edit Profile
          </button>
          <button className="cursor-pointer px-5 py-3 rounded-lg border border-white/20 hover:border-orange-500 transition">
            Deposit Funds
          </button>
          <button className="cursor-pointer px-5 py-3 rounded-lg border border-white/20 hover:border-orange-500 transition">
            Withdraw
          </button>
        </section>
      </main>
    </div>
  );
}
