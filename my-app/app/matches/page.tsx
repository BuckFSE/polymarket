'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, Search, Filter, TrendingUp, Clock, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import BetModal from '@/app/components/BetModal';

interface Match {
  id: string;
  player_a_name: string;
  player_b_name: string;
  player_a_image_url?: string;
  player_b_image_url?: string;
  status: 'upcoming' | 'betting_open' | 'live' | 'settled';
  start_time: string;
  stream_url?: string;
  pool_size_usdc: number;
  current_odds_player_a: number;
  current_odds_player_b: number;
  total_bets_player_a: number;
  total_bets_player_b: number;
}

const ADMIN_MATCHES_STORAGE_KEY = 'hoopbet-admin-matches';

function normalizeMatch(raw: Partial<Match> & Record<string, unknown>): Match {
  const pool = Number(raw.pool_size_usdc ?? 0);
  const totalA = Number(raw.total_bets_player_a ?? raw.player_a_total ?? Math.floor(pool / 2));
  const totalB = Number(raw.total_bets_player_b ?? raw.player_b_total ?? Math.max(0, pool - totalA));

  return {
    id: String(raw.id ?? `match_${Date.now()}`),
    player_a_name: String(raw.player_a_name ?? 'Player A'),
    player_b_name: String(raw.player_b_name ?? 'Player B'),
    player_a_image_url: typeof raw.player_a_image_url === 'string' ? raw.player_a_image_url : undefined,
    player_b_image_url: typeof raw.player_b_image_url === 'string' ? raw.player_b_image_url : undefined,
    status: (raw.status as Match['status']) || 'upcoming',
    start_time: typeof raw.start_time === 'string' ? raw.start_time : new Date().toISOString(),
    stream_url: typeof raw.stream_url === 'string' ? raw.stream_url : undefined,
    pool_size_usdc: pool,
    current_odds_player_a: Number(raw.current_odds_player_a ?? 1.9),
    current_odds_player_b: Number(raw.current_odds_player_b ?? 1.9),
    total_bets_player_a: totalA,
    total_bets_player_b: totalB,
  };
}

export default function MatchesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming' | 'betting_open'>('all');
  const [sortBy, setSortBy] = useState<'pool' | 'time' | 'trending'>('pool');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [userBalance] = useState(2500); // Mock user balance

  // Seed data used only when no admin-created matches exist yet.
  const seedMatches: Match[] = [
    {
      id: '1',
      player_a_name: 'Trae 1v1',
      player_b_name: 'JBalvin Hoops',
      status: 'live',
      start_time: new Date().toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: 12450,
      current_odds_player_a: 1.85,
      current_odds_player_b: 2.05,
      total_bets_player_a: 7500,
      total_bets_player_b: 4950,
    },
    {
      id: '2',
      player_a_name: 'King Buckets',
      player_b_name: 'Hooper Elite',
      status: 'betting_open',
      start_time: new Date(Date.now() + 3600000).toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: 8900,
      current_odds_player_a: 1.92,
      current_odds_player_b: 1.98,
      total_bets_player_a: 5200,
      total_bets_player_b: 3700,
    },
    {
      id: '3',
      player_a_name: 'StreetBall King',
      player_b_name: 'NYC Runner',
      status: 'upcoming',
      start_time: new Date(Date.now() + 7200000).toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: 5200,
      current_odds_player_a: 2.1,
      current_odds_player_b: 1.75,
      total_bets_player_a: 2800,
      total_bets_player_b: 2400,
    },
    {
      id: '4',
      player_a_name: 'Bucket Getter',
      player_b_name: 'Three Point Sniper',
      status: 'betting_open',
      start_time: new Date(Date.now() + 1800000).toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: 15600,
      current_odds_player_a: 1.88,
      current_odds_player_b: 2.02,
      total_bets_player_a: 9200,
      total_bets_player_b: 6400,
    },
    {
      id: '5',
      player_a_name: 'Hoop Dreams',
      player_b_name: 'Ballin Out',
      status: 'upcoming',
      start_time: new Date(Date.now() + 10800000).toISOString(),
      stream_url: 'https://youtube.com/live',
      pool_size_usdc: 3800,
      current_odds_player_a: 1.95,
      current_odds_player_b: 1.95,
      total_bets_player_a: 1900,
      total_bets_player_b: 1900,
    },
  ];
  const [allMatches, setAllMatches] = useState<Match[]>([]);

  useEffect(() => {
    const loadMatches = () => {
      try {
        const stored = localStorage.getItem(ADMIN_MATCHES_STORAGE_KEY);
        if (!stored) {
          setAllMatches(seedMatches);
          return;
        }
        const parsed = JSON.parse(stored) as Array<Partial<Match> & Record<string, unknown>>;
        const adminMatches = Array.isArray(parsed) ? parsed.map(normalizeMatch) : [];
        setAllMatches(adminMatches.length > 0 ? adminMatches : seedMatches);
      } catch {
        setAllMatches(seedMatches);
      }
    };

    loadMatches();
    window.addEventListener('storage', loadMatches);
    window.addEventListener('focus', loadMatches);
    return () => {
      window.removeEventListener('storage', loadMatches);
      window.removeEventListener('focus', loadMatches);
    };
  }, []);

  // Filter matches
  const filteredMatches = useMemo(() => {
    let result = [...allMatches];

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(m => m.status === statusFilter);
    }

    // Search filter
    if (searchQuery) {
      result = result.filter(m =>
        m.player_a_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.player_b_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case 'pool':
        result.sort((a, b) => b.pool_size_usdc - a.pool_size_usdc);
        break;
      case 'time':
        result.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
        break;
      case 'trending':
        result.sort((a, b) => (b.total_bets_player_a + b.total_bets_player_b) - (a.total_bets_player_a + a.total_bets_player_b));
        break;
    }

    return result;
  }, [searchQuery, statusFilter, sortBy]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date.getTime() - now.getTime();

    if (diff < 0) return 'Started';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return date.toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'betting_open':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'upcoming':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'settled':
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
      default:
        return 'bg-white/10 text-white border-white/20';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'live':
        return '🔴 LIVE';
      case 'betting_open':
        return '🟢 BETTING OPEN';
      case 'upcoming':
        return '🔵 UPCOMING';
      case 'settled':
        return '⚪ SETTLED';
      default:
        return status.toUpperCase();
    }
  };

  const handlePlaceBet = async (data: { playerId: string; amount: number; odds: number }) => {
    // TODO: Call backend API to place bet
    console.log('Bet placed:', data);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-white/10 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <BarChart3  className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold">HoopBet</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
              Admin
            </Link>
            <Link href="/wallet" className="px-4 py-2 rounded-lg border border-white/20 hover:border-orange-500 transition">
              Wallet
            </Link>
            <Link href="/profile" className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 transition font-semibold">
              Profile
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Live Matches</h1>
          <p className="text-gray-400">Browse and bet on 1v1 basketball games</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search players..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition"
            />
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-6 py-3 border border-white/10 rounded-lg hover:border-orange-500 transition flex items-center gap-2 cursor-pointer"
          >
            <Filter className="w-5 h-5" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mb-8 bg-white/5 border border-white/10 rounded-lg p-6 space-y-6">
            <div>
              <h3 className="font-semibold mb-4">Status</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(['all', 'live', 'betting_open', 'upcoming'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`cursor-pointer px-4 py-2 rounded-lg border transition ${
                      statusFilter === status
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {status === 'all' ? 'All' : status === 'betting_open' ? 'Betting Open' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-px bg-white/10" />

            <div>
              <h3 className="font-semibold mb-4">Sort By</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {(['pool', 'time', 'trending'] as const).map(sort => (
                  <button
                    key={sort}
                    onClick={() => setSortBy(sort)}
                    className={`cursor-pointer px-4 py-2 rounded-lg border transition ${
                      sortBy === sort
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {sort === 'pool' ? 'Pool Size' : sort === 'time' ? 'Start Time' : 'Trending'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Matches Grid */}
        {filteredMatches.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white/5 border border-white/10 rounded-lg overflow-hidden hover:border-orange-500/50 transition cursor-pointer group"
              >
                {/* Status Badge */}
                <div className="relative h-2 bg-gradient-to-r from-orange-500/20 to-purple-500/20">
                  <div className={`absolute top-0 left-0 right-0 bottom-0 border-b ${getStatusColor(match.status)}`} />
                </div>

                <div className="p-6 space-y-4">
                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 text-xs font-semibold rounded border ${getStatusColor(match.status)}`}>
                      {getStatusLabel(match.status)}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(match.start_time)}
                    </span>
                  </div>

                  {/* Players */}
                  <div className="space-y-3">
                    {/* Player A */}
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">{match.player_a_name}</span>
                      <span className="text-sm font-bold text-orange-400">{match.current_odds_player_a.toFixed(2)}x</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-orange-400"
                        style={{
                          width: `${(match.total_bets_player_a / (match.total_bets_player_a + match.total_bets_player_b)) * 100}%`,
                        }}
                      />
                    </div>

                    {/* Player B */}
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">{match.player_b_name}</span>
                      <span className="text-sm font-bold text-purple-400">{match.current_odds_player_b.toFixed(2)}x</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-purple-400"
                        style={{
                          width: `${(match.total_bets_player_b / (match.total_bets_player_a + match.total_bets_player_b)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Pool Info */}
                  <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Users className="w-4 h-4" />
                      <span className="text-xs">Total Bets</span>
                    </div>
                    <span className="font-bold text-orange-500">${match.pool_size_usdc.toLocaleString()}</span>
                  </div>

                  {/* CTA Button */}
                  <div className="p-6">
                    <button
                      onClick={() => setSelectedMatch(match)}
                      className="cursor-pointer w-full py-3 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold text-sm transition group-hover:shadow-lg group-hover:shadow-orange-500/20"
                    >
                      {match.status === 'live' || match.status === 'betting_open'
                        ? 'Place Bet'
                        : 'View Match'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <TrendingUp className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No matches found</h3>
            <p className="text-gray-400">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>

      {/* Bet Modal */}
      {selectedMatch && (
        <BetModal
          isOpen={!!selectedMatch}
          onClose={() => setSelectedMatch(null)}
          match={selectedMatch}
          userBalance={userBalance}
          onPlaceBet={handlePlaceBet}
        />
      )}
    </div>
  );
}