import express, { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

interface PlaceBetBody {
  match_id: string;
  player_choice: string; // UUID of selected player
  amount_usdc: number;
}

// Place a bet
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { match_id, player_choice, amount_usdc }: PlaceBetBody = req.body;

    // Validation
    if (!match_id || !player_choice || !amount_usdc) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'All fields are required' },
      });
    }

    if (amount_usdc < 5 || amount_usdc > 10000) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_AMOUNT', message: 'Bet must be between $5 and $10,000' },
      });
    }

    // Get user and check balance
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('balance_usdc')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found' },
      });
    }

    if (user.balance_usdc < amount_usdc) {
      return res.status(400).json({
        success: false,
        error: { code: 'INSUFFICIENT_BALANCE', message: 'Insufficient balance' },
      });
    }

    // Get match and current odds
    const { data: match, error: matchError } = await supabase
      .from('matches')
      .select('*')
      .eq('id', match_id)
      .single();

    if (matchError || !match) {
      return res.status(404).json({
        success: false,
        error: { code: 'MATCH_NOT_FOUND', message: 'Match not found' },
      });
    }

    if (match.status !== 'live' && match.status !== 'betting_open') {
      return res.status(400).json({
        success: false,
        error: { code: 'BETTING_CLOSED', message: 'Betting is closed for this match' },
      });
    }

    // Determine odds at placement
    const odds_at_placement = player_choice === match.player_a_id
      ? match.current_odds_player_a
      : match.current_odds_player_b;

    const potential_payout = amount_usdc * odds_at_placement;

    // Create bet
    const { data: newBet, error: betError } = await supabase
      .from('bets')
      .insert([
        {
          user_id: userId,
          match_id,
          player_choice,
          amount_usdc,
          odds_at_placement,
          potential_payout_usdc: potential_payout,
          status: 'active',
          payout_status: 'pending',
        },
      ])
      .select()
      .single();

    if (betError) throw betError;

    // Deduct from user balance
    const { error: updateError } = await supabase
      .from('users')
      .update({ balance_usdc: user.balance_usdc - amount_usdc })
      .eq('id', userId);

    if (updateError) throw updateError;

    // Update match pool
    const totalBetsField = player_choice === match.player_a_id
      ? 'total_bets_player_a'
      : 'total_bets_player_b';

    await supabase
      .from('matches')
      .update({
        [totalBetsField]: match[totalBetsField] + amount_usdc,
        pool_size_usdc: match.pool_size_usdc + amount_usdc,
      })
      .eq('id', match_id);

    // Record transaction
    await supabase
      .from('wallet_transactions')
      .insert([
        {
          user_id: userId,
          transaction_type: 'bet_placed',
          amount_usdc,
          status: 'confirmed',
          balance_after_usdc: user.balance_usdc - amount_usdc,
          description: `Bet on ${match.player_a_name} vs ${match.player_b_name}`,
        },
      ]);

    res.status(201).json({
      success: true,
      data: newBet,
    });
  } catch (err) {
    console.error('Place bet error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'BET_FAILED', message: 'Failed to place bet' },
    });
  }
});

// Get user bets
router.get('/user/:userId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const { data: bets, error, count } = await supabase
      .from('bets')
      .select('*')
      .eq('user_id', userId)
      .order('placed_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (error) throw error;

    res.json({
      success: true,
      data: bets,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        total: count || 0,
      },
    });
  } catch (err) {
    console.error('Get user bets error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: 'Failed to fetch bets' },
    });
  }
});

export default router;