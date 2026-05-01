'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, ChevronRight, Clock, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { HoopbetClient } from '@/app/client/index';
import AdminGuard from '../AdminGuard';

interface Match {
  id: string;
  player_a_name: string;
  player_b_name: string;
  status: 'upcoming' | 'betting_open' | 'live' | 'settled' | 'cancelled';
  pool_size_usdc: number;
  player_a_total: number;
  player_b_total: number;
  escrow_account?: string;
}

const ADMIN_MATCHES_STORAGE_KEY = 'hoopbet-admin-matches';

export default function AdminDashboard() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [resolving, setResolving] = useState(false);
  const [winner, setWinner] = useState<'a' | 'b' | null>(null);
  const [platformFeeBps, setPlatformFeeBps] = useState(250); // 2.5%
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch matches
  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const stored = localStorage.getItem(ADMIN_MATCHES_STORAGE_KEY);
      const parsed = stored ? (JSON.parse(stored) as Match[]) : [];
      const activeMatches = parsed.filter(
        (match) => match.status === 'live' || match.status === 'betting_open'
      );
      setMatches(activeMatches);
    } catch (err) {
      setError('Failed to fetch admin-created matches');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveMatch = async () => {
    if (!selectedMatch || !winner || !wallet.publicKey) {
      setError('Please select a match and winner');
      return;
    }

    setResolving(true);
    setError('');
    setSuccess('');

    try {
      const client = new HoopbetClient(connection, wallet);

      // TODO: Get actual token accounts from database
      const escrowTokenAccount = new PublicKey(selectedMatch.escrow_account || '');
      const adminFeeAccount = new PublicKey(wallet.publicKey);

      const tx = await client.resolveMatch(
        selectedMatch.id,
        winner === 'a' ? 'A' : 'B',
        platformFeeBps,
        escrowTokenAccount,
        adminFeeAccount
      );

      // Update backend
      await fetch(`/api/matches/${selectedMatch.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          winner: winner === 'a' ? selectedMatch.player_a_name : selectedMatch.player_b_name,
          tx_signature: tx,
          platform_fee_bps: platformFeeBps,
        }),
      });

      setSuccess(`Match resolved! Winner: ${winner === 'a' ? selectedMatch.player_a_name : selectedMatch.player_b_name}`);
      setSelectedMatch(null);
      setWinner(null);
      await fetchMatches();
    } catch (err) {
      console.error('Error resolving match:', err);
      setError('Failed to resolve match on-chain');
    } finally {
      setResolving(false);
    }
  };

  return (
    <AdminGuard>
      <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-gray-400 hover:text-white transition">
              Create Matchups
            </Link>
            <Link href="/matches" className="text-gray-400 hover:text-white transition">
              Live Matches
            </Link>
            <WalletMultiButton />
          </div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Match Management</h1>
          <p className="text-gray-400">Resolve matches and distribute payouts</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Matches', value: matches.length },
            { label: 'Open for Betting', value: matches.filter(m => m.status === 'betting_open').length },
            { label: 'Live Now', value: matches.filter(m => m.status === 'live').length },
            { label: 'Total Pool', value: `$${matches.reduce((acc, m) => acc + m.pool_size_usdc, 0).toLocaleString()}` },
          ].map((stat, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-lg p-4">
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Matches Table */}
        <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-sm font-semibold">Match</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold">Pool Size</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold">Player A</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold">Player B</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center">
                      <Loader className="w-6 h-6 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : matches.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                      No active matches
                    </td>
                  </tr>
                ) : (
                  matches.map(match => (
                    <tr key={match.id} className="border-b border-white/10 hover:bg-white/5 transition">
                      <td className="px-6 py-4">
                        <div className="font-semibold">{match.player_a_name} vs {match.player_b_name}</div>
                        <div className="text-xs text-gray-400 mt-1">ID: {match.id.slice(0, 8)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1 ${
                          match.status === 'live' ? 'bg-red-500/20 text-red-300' :
                          match.status === 'betting_open' ? 'bg-green-500/20 text-green-300' :
                          'bg-gray-500/20 text-gray-300'
                        }`}>
                          {match.status === 'live' ? '🔴' : match.status === 'betting_open' ? '🟢' : '⚪'}
                          {match.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">
                        ${match.pool_size_usdc.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-sm">${match.player_a_total.toLocaleString()}</div>
                        <div className="text-xs text-gray-400">{((match.player_a_total / match.pool_size_usdc) * 100).toFixed(0)}%</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-sm">${match.player_b_total.toLocaleString()}</div>
                        <div className="text-xs text-gray-400">{((match.player_b_total / match.pool_size_usdc) * 100).toFixed(0)}%</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setSelectedMatch(match)}
                          className="cursor-pointer text-orange-500 hover:text-orange-400 transition inline-flex items-center gap-1"
                        >
                          Resolve <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Resolve Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black border border-white/10 rounded-lg max-w-md w-full p-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Resolve Match</h2>
              <p className="text-gray-400 text-sm">
                {selectedMatch.player_a_name} vs {selectedMatch.player_b_name}
              </p>
              <p className="text-orange-500 font-semibold text-lg mt-2">
                Pool: ${selectedMatch.pool_size_usdc.toLocaleString()}
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                <p className="text-sm text-green-300">{success}</p>
              </div>
            )}

            {/* Winner Selection */}
            <div>
              <label className="block text-sm font-semibold mb-3">Select Winner</label>
              <div className="space-y-2">
                <button
                  onClick={() => setWinner('a')}
                  className={`cursor-pointer w-full p-4 rounded-lg border-2 transition text-left ${
                    winner === 'a'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <p className="font-semibold">{selectedMatch.player_a_name}</p>
                  <p className="text-sm text-gray-400">${selectedMatch.player_a_total.toLocaleString()} wagered</p>
                </button>
                <button
                  onClick={() => setWinner('b')}
                  className={`cursor-pointer w-full p-4 rounded-lg border-2 transition text-left ${
                    winner === 'b'
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <p className="font-semibold">{selectedMatch.player_b_name}</p>
                  <p className="text-sm text-gray-400">${selectedMatch.player_b_total.toLocaleString()} wagered</p>
                </button>
              </div>
            </div>

            {/* Platform Fee */}
            <div>
              <label className="block text-sm font-semibold mb-2">Platform Fee (basis points)</label>
              <input
                type="number"
                value={platformFeeBps}
                onChange={(e) => setPlatformFeeBps(Number(e.target.value))}
                min="0"
                max="1000"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-orange-500 focus:outline-none transition"
              />
              <p className="text-xs text-gray-400 mt-2">
                Fee: ${((selectedMatch.pool_size_usdc * platformFeeBps) / 10000).toFixed(2)} USDC
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSelectedMatch(null);
                  setWinner(null);
                }}
                className="cursor-pointer flex-1 py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleResolveMatch}
                disabled={resolving || !winner}
                className="cursor-pointer flex-1 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                {resolving ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Resolving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Resolve Match
                  </>
                )}
              </button>
            </div>

            {/* TX Info */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-xs text-blue-300">
                This will create an on-chain transaction to distribute payouts to winners and collect platform fees.
              </p>
            </div>
          </div>
        </div>
      )}
      </div>
    </AdminGuard>
  );
}

// Wallet button component
function WalletMultiButton() {
  return (
    <div className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold transition">
      Connect Wallet
    </div>
  );
}