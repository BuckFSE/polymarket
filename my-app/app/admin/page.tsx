'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Plus, Trash2 } from 'lucide-react';
import AdminGuard from './AdminGuard';

type MatchStatus = 'upcoming' | 'betting_open' | 'live' | 'settled';

interface AdminMatch {
  id: string;
  player_a_name: string;
  player_b_name: string;
  status: MatchStatus;
  start_time: string;
  stream_url?: string;
  pool_size_usdc: number;
  current_odds_player_a: number;
  current_odds_player_b: number;
  total_bets_player_a: number;
  total_bets_player_b: number;
}

const STORAGE_KEY = 'hoopbet-admin-matches';

export default function AdminPage() {
  const [playerA, setPlayerA] = useState('');
  const [playerB, setPlayerB] = useState('');
  const [status, setStatus] = useState<MatchStatus>('betting_open');
  const [startTime, setStartTime] = useState('');
  const [poolSize, setPoolSize] = useState(1000);
  const [oddsA, setOddsA] = useState(1.9);
  const [oddsB, setOddsB] = useState(1.9);
  const [matches, setMatches] = useState<AdminMatch[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as AdminMatch[];
      setMatches(parsed);
    } catch {
      setMatches([]);
    }
  }, []);

  const persistMatches = (nextMatches: AdminMatch[]) => {
    setMatches(nextMatches);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMatches));
  };

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!playerA.trim() || !playerB.trim()) {
      setMessage('Please enter both player names.');
      return;
    }

    const safePool = Math.max(0, Number(poolSize) || 0);
    const totalBetsA = Math.floor(safePool / 2);
    const totalBetsB = safePool - totalBetsA;

    const newMatch: AdminMatch = {
      id: `admin_${Date.now()}`,
      player_a_name: playerA.trim(),
      player_b_name: playerB.trim(),
      status,
      start_time: startTime ? new Date(startTime).toISOString() : new Date().toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: safePool,
      current_odds_player_a: Number(oddsA) || 1.9,
      current_odds_player_b: Number(oddsB) || 1.9,
      total_bets_player_a: totalBetsA,
      total_bets_player_b: totalBetsB,
    };

    persistMatches([newMatch, ...matches]);
    setPlayerA('');
    setPlayerB('');
    setStatus('betting_open');
    setStartTime('');
    setOddsA(1.9);
    setOddsB(1.9);
    setMessage('Matchup added. It will now appear on /matches.');
  };

  const handleDeleteMatch = (id: string) => {
    const nextMatches = matches.filter((match) => match.id !== id);
    persistMatches(nextMatches);
  };

  return (
    <AdminGuard>
      <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/matches" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
              View Matches
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h1 className="text-3xl font-bold mb-2">Add Matchup</h1>
          <p className="text-gray-400 mb-6">Create games manually so users can bet on them.</p>

          <form onSubmit={handleCreateMatch} className="grid md:grid-cols-2 gap-4">
            <input
              value={playerA}
              onChange={(e) => setPlayerA(e.target.value)}
              placeholder="Player A name"
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
            />
            <input
              value={playerB}
              onChange={(e) => setPlayerB(e.target.value)}
              placeholder="Player B name"
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as MatchStatus)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
            >
              <option value="upcoming">Upcoming</option>
              <option value="betting_open">Betting Open</option>
              <option value="live">Live</option>
              <option value="settled">Settled</option>
            </select>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-orange-500 focus:outline-none"
            />
           
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                step="0.01"
                min="1.01"
                value={oddsA}
                onChange={(e) => setOddsA(Number(e.target.value))}
                placeholder="Odds A"
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="number"
                step="0.01"
                min="1.01"
                value={oddsB}
                onChange={(e) => setOddsB(Number(e.target.value))}
                placeholder="Odds B"
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="md:col-span-2 cursor-pointer rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold px-5 py-3 inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Matchup
            </button>
          </form>

          {message && <p className="mt-4 text-sm text-orange-400">{message}</p>}
        </section>

        <section className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-xl font-bold">Admin-Created Matchups</h2>
          </div>
          {matches.length === 0 ? (
            <p className="px-6 py-8 text-gray-400">No custom matchups yet.</p>
          ) : (
            <div className="divide-y divide-white/10">
              {matches.map((match) => (
                <div key={match.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{match.player_a_name} vs {match.player_b_name}</p>
                    <p className="text-xs text-gray-400">
                      {match.status} · Pool ${match.pool_size_usdc.toLocaleString()} · {new Date(match.start_time).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteMatch(match.id)}
                    className="cursor-pointer rounded-lg border border-white/20 px-3 py-2 hover:border-red-500 text-sm inline-flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      </div>
    </AdminGuard>
  );
}
