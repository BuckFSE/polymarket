import express, { Router, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { authenticateToken } from '@/middleware/auth';

const router = Router();
const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!);

// Get all matches with filtering
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    let query = supabase
      .from('matches')
      .select('*')
      .order('start_time', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data: matches, error, count } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data: matches,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        total: count || 0,
      },
    });
  } catch (err) {
    console.error('Get matches error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: 'Failed to fetch matches' },
    });
  }
});

// Get single match
router.get('/:matchId', async (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;

    const { data: match, error } = await supabase
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .single();

    if (error || !match) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Match not found' },
      });
    }

    res.json({
      success: true,
      data: match,
    });
  } catch (err) {
    console.error('Get match error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: 'Failed to fetch match' },
    });
  }
});

// Create match (admin only)
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { player_a_id, player_b_id, player_a_name, player_b_name, start_time, initial_odds_player_a, initial_odds_player_b } = req.body;

    // TODO: Check if user is admin

    const { data: newMatch, error } = await supabase
      .from('matches')
      .insert([
        {
          player_a_id,
          player_b_id,
          player_a_name,
          player_b_name,
          start_time,
          initial_odds_player_a,
          initial_odds_player_b,
          current_odds_player_a: initial_odds_player_a,
          current_odds_player_b: initial_odds_player_b,
          status: 'upcoming',
          pool_size_usdc: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data: newMatch,
    });
  } catch (err) {
    console.error('Create match error:', err);
    res.status(500).json({
      success: false,
      error: { code: 'CREATE_FAILED', message: 'Failed to create match' },
    });
  }
});

export default router;