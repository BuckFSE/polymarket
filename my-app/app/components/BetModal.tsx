'use client';

import { useState, useEffect } from 'react';
import { X, AlertCircle, TrendingUp, Zap } from 'lucide-react';

interface BetModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: {
    id: string;
    player_a_name: string;
    player_b_name: string;
    current_odds_player_a: number;
    current_odds_player_b: number;
    status: string;
  };
  userBalance: number;
  onPlaceBet: (data: { playerId: string; amount: number; odds: number }) => Promise<void>;
}

export default function BetModal({
  isOpen,
  onClose,
  match,
  userBalance,
  onPlaceBet,
}: BetModalProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<'a' | 'b' | null>(null);
  const [betAmount, setBetAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSelectedPlayer(null);
      setBetAmount('');
      setError('');
      setSuccess(false);
    }
  }, [isOpen]);

  const selectedPlayerName =
    selectedPlayer === 'a' ? match.player_a_name : match.player_b_name;
  const selectedOdds =
    selectedPlayer === 'a'
      ? match.current_odds_player_a
      : match.current_odds_player_b;

  const amount = parseFloat(betAmount) || 0;
  const potentialPayout = amount * selectedOdds;
  const netProfit = potentialPayout - amount;

  const handleBetAmountChange = (value: string) => {
    // Only allow numbers and decimal
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setBetAmount(value);
      setError('');
    }
  };

  const handleQuickAmount = (quickAmount: number) => {
    setBetAmount(quickAmount.toString());
    setError('');
  };

  const handlePlaceBet = async () => {
    setError('');

    // Validation
    if (!selectedPlayer) {
      setError('Please select a player');
      return;
    }

    if (!betAmount || amount <= 0) {
      setError('Please enter a valid bet amount');
      return;
    }

    if (amount > userBalance) {
      setError(`Insufficient balance. You have $${userBalance.toFixed(2)} USDC`);
      return;
    }

    if (amount < 5) {
      setError('Minimum bet is $5');
      return;
    }

    if (amount > 10000) {
      setError('Maximum bet is $10,000');
      return;
    }

    setLoading(true);
    try {
      await onPlaceBet({
        playerId: selectedPlayer,
        amount,
        odds: selectedOdds,
      });
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError('Failed to place bet. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black border border-white/10 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white">Place Your Bet</h2>
          <button
            onClick={onClose}
            className="cursor-pointer text-gray-400 hover:text-white transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {success ? (
          // Success State
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">
                Bet Placed!
              </h3>
              <p className="text-gray-400 text-sm">
                Your bet on {selectedPlayerName} has been confirmed.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Bet Amount</span>
                <span className="font-semibold">${amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Potential Payout</span>
                <span className="font-semibold text-green-400">
                  ${potentialPayout.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Player Selection */}
            <div>
              <label className="block text-sm font-semibold mb-3 text-white">
                Select Player
              </label>
              <div className="space-y-2">
                {/* Player A */}
                <button
                  onClick={() => setSelectedPlayer('a')}
                  className={`cursor-pointer
                    w-full p-4 rounded-lg border-2 transition flex items-center justify-between ${
                    selectedPlayer === 'a'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-white">
                      {match.player_a_name}
                    </p>
                    <p className="text-xs text-gray-400">
                      Odds: {match.current_odds_player_a.toFixed(2)}x
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPlayer === 'a'
                        ? 'border-orange-500 bg-orange-500'
                        : 'border-white/30'
                    }`}
                  >
                    {selectedPlayer === 'a' && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </button>

                {/* Player B */}
                <button
                  onClick={() => setSelectedPlayer('b')}
                  className={`cursor-pointer w-full p-4 rounded-lg border-2 transition flex items-center justify-between ${
                    selectedPlayer === 'b'
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="text-left">
                    <p className="font-semibold text-white">
                      {match.player_b_name}
                    </p>
                    <p className="text-xs text-gray-400">
                      Odds: {match.current_odds_player_b.toFixed(2)}x
                    </p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPlayer === 'b'
                        ? 'border-purple-500 bg-purple-500'
                        : 'border-white/30'
                    }`}
                  >
                    {selectedPlayer === 'b' && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </button>
              </div>
            </div>

            {/* Bet Amount */}
            {selectedPlayer && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-white">
                    Bet Amount (USDC)
                  </label>
                  <span className="text-xs text-gray-400">
                    Balance: ${userBalance.toFixed(2)}
                  </span>
                </div>

                <div className="relative mb-3">
                  <span className="absolute left-3 top-3 text-gray-400">$</span>
                  <input
                    type="text"
                    value={betAmount}
                    onChange={(e) => handleBetAmountChange(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-4 py-3 text-white placeholder-gray-500 focus:border-orange-500 focus:outline-none transition text-lg font-semibold"
                  />
                </div>

                {/* Quick Amount Buttons */}
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {[5, 10, 25, 50].map((quickAmount) => (
                    <button
                      key={quickAmount}
                      onClick={() => handleQuickAmount(quickAmount)}
                      className="cursor-pointer py-2 text-xs font-semibold border border-white/10 rounded-lg hover:border-orange-500 hover:text-orange-500 transition"
                    >
                      ${quickAmount}
                    </button>
                  ))}
                </div>

                {/* Bet Summary */}
                {amount > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Bet on</span>
                      <span className="font-semibold">{selectedPlayerName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Odds</span>
                      <span className="font-semibold">{selectedOdds.toFixed(2)}x</span>
                    </div>
                    <div className="h-px bg-white/10" />
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Stake</span>
                      <span className="font-semibold">${amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Potential Win</span>
                      <span className="font-semibold text-green-400">
                        ${potentialPayout.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400 text-sm">Net Profit</span>
                      <span className="font-semibold text-green-400">
                        +${netProfit.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Warnings */}
                {amount > userBalance && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex gap-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <p className="text-xs text-red-300">
                      Insufficient balance. You need ${(
                        amount - userBalance
                      ).toFixed(2)} more.
                    </p>
                  </div>
                )}

                {amount > 0 && amount < 5 && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 flex gap-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                    <p className="text-xs text-yellow-300">
                      Minimum bet is $5
                    </p>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex gap-2 mb-4">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    <p className="text-xs text-red-300">{error}</p>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="cursor-pointer flex-1 py-3 border border-white/10 rounded-lg font-semibold hover:border-white/20 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePlaceBet}
                    disabled={
                      loading ||
                      !selectedPlayer ||
                      !betAmount ||
                      amount <= 0 ||
                      amount > userBalance
                    }
                    className="cursor-pointer flex-1 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Placing...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        Place Bet
                      </>
                    )}
                  </button>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-gray-500 text-center mt-4">
                  By placing this bet, you agree to our{' '}
                  <a href="#" className="text-orange-500 hover:underline">
                    Terms & Conditions
                  </a>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}