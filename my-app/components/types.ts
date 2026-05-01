// ============ USER TYPES ============

export interface User {
  id: string;
  email: string;
  username?: string;
  wallet_address: string;
  wallet_public_key?: string;
  balance_usdc: number;
  kyc_tier: 1 | 2; // 1 = email verified, 2 = Stripe Identity verified
  kyc_status: 'pending' | 'verified' | 'rejected';
  kyc_id_stripe?: string;
  is_creator: boolean;
  creator_name?: string;
  creator_followers?: number;
  creator_verified: boolean;
  social_links?: {
    youtube?: string;
    tiktok?: string;
    instagram?: string;
    twitter?: string;
  };
  profile_image_url?: string;
  created_at: string;
  updated_at: string;
}

export type CreateUserDTO = Pick<User, 'email' | 'wallet_address'> & {
  username?: string;
};

export type UpdateUserDTO = Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;

// ============ MATCH TYPES ============

export interface Match {
  id: string;
  player_a_id: string;
  player_b_id: string;
  player_a_name: string;
  player_b_name: string;
  player_a_image_url?: string;
  player_b_image_url?: string;
  status: 'upcoming' | 'betting_open' | 'live' | 'settled' | 'cancelled';
  start_time: string; // ISO 8601
  stream_url?: string;
  description?: string;
  pool_size_usdc: number;
  initial_odds_player_a: number; // e.g., 1.85
  initial_odds_player_b: number;
  current_odds_player_a: number;
  current_odds_player_b: number;
  total_bets_player_a: number;
  total_bets_player_b: number;
  winner_id?: string; // UUID of winning player
  resolved_at?: string;
  resolved_by_admin_id?: string;
  cancelled_reason?: string;
  house_seed_amount: number;
  created_at: string;
  updated_at: string;
}

export type CreateMatchDTO = Pick<
  Match,
  | 'player_a_id'
  | 'player_b_id'
  | 'player_a_name'
  | 'player_b_name'
  | 'start_time'
  | 'initial_odds_player_a'
  | 'initial_odds_player_b'
> & {
  player_a_image_url?: string;
  player_b_image_url?: string;
  stream_url?: string;
  description?: string;
  house_seed_amount?: number;
};

export type UpdateMatchDTO = Partial<Omit<Match, 'id' | 'created_at' | 'updated_at'>>;

export interface MatchWithOdds extends Match {
  implied_probability_player_a: number;
  implied_probability_player_b: number;
}

// ============ BET TYPES ============

export interface Bet {
  id: string;
  user_id: string;
  match_id: string;
  player_choice: string; // UUID of selected player
  amount_usdc: number;
  odds_at_placement: number;
  potential_payout_usdc: number;
  status: 'active' | 'won' | 'lost' | 'refunded' | 'cancelled';
  won?: boolean;
  payout_amount_usdc?: number;
  payout_tx_signature?: string; // Solana tx signature
  payout_status: 'pending' | 'confirmed' | 'failed';
  placed_at: string;
  settled_at?: string;
  created_at: string;
  updated_at: string;
}

export type CreateBetDTO = Pick<
  Bet,
  'user_id' | 'match_id' | 'player_choice' | 'amount_usdc'
> & {
  odds_at_placement: number;
};

export type BetWithDetails = Bet & {
  user: User;
  match: Match;
  selected_player: User;
};

// ============ WALLET & TRANSACTION TYPES ============

export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'bet_placed'
  | 'payout'
  | 'refund';

export interface WalletTransaction {
  id: string;
  user_id: string;
  transaction_type: TransactionType;
  amount_usdc: number;
  tx_hash?: string; // Solana tx hash
  status: 'pending' | 'confirmed' | 'failed';
  balance_after_usdc: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Deposit {
  id: string;
  user_id: string;
  amount_usdc: number;
  payment_method: 'card' | 'apple_pay' | 'google_pay';
  stripe_payment_intent_id?: string;
  status: 'pending' | 'confirmed' | 'failed';
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export type CreateDepositDTO = Pick<
  Deposit,
  'user_id' | 'amount_usdc' | 'payment_method'
>;

export interface Withdrawal {
  id: string;
  user_id: string;
  amount_usdc: number;
  destination_address: string; // Solana address or bank account
  withdrawal_type: 'wallet' | 'bank';
  status: 'pending' | 'processing' | 'confirmed' | 'failed';
  tx_hash?: string;
  requested_at: string;
  processed_at?: string;
  scheduled_for: string; // 24 hour delay timestamp
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export type CreateWithdrawalDTO = Pick<
  Withdrawal,
  'user_id' | 'amount_usdc' | 'destination_address' | 'withdrawal_type'
>;

// ============ CREATOR EARNINGS TYPES ============

export interface CreatorEarnings {
  id: string;
  creator_id: string;
  match_id: string;
  platform_fee_total: number;
  creator_share_percentage: number; // e.g., 1.5
  creator_earnings_usdc: number;
  payout_status: 'pending' | 'confirmed' | 'failed';
  payout_tx_signature?: string;
  payout_date?: string;
  created_at: string;
  updated_at: string;
}

// ============ ADMIN TYPES ============

export type AdminAction =
  | 'match_created'
  | 'match_locked'
  | 'match_resolved'
  | 'match_cancelled'
  | 'user_flagged'
  | 'dispute_resolved';

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: AdminAction;
  entity_type: 'match' | 'user' | 'bet' | 'dispute';
  entity_id?: string;
  details?: Record<string, unknown>;
  created_at: string;
}

// ============ DISPUTE TYPES ============

export type DisputeStatus = 'open' | 'investigating' | 'resolved' | 'closed';
export type DisputeResolution = 'player_a_wins' | 'player_b_wins' | 'refund_all';

export interface Dispute {
  id: string;
  match_id: string;
  reported_by_user_id?: string;
  dispute_reason: string;
  status: DisputeStatus;
  admin_notes?: string;
  resolved_by_admin_id?: string;
  resolution?: DisputeResolution;
  created_at: string;
  resolved_at?: string;
}

export type CreateDisputeDTO = Pick<
  Dispute,
  'match_id' | 'dispute_reason'
> & {
  reported_by_user_id?: string;
};

// ============ FRAUD ALERT TYPES ============

export type AlertType =
  | 'single_user_pool_concentration'
  | 'same_ip_multiple_accounts'
  | 'unusual_withdrawal';

export type AlertSeverity = 'low' | 'medium' | 'high';

export interface FraudAlert {
  id: string;
  alert_type: AlertType;
  user_id?: string;
  match_id?: string;
  severity: AlertSeverity;
  description: string;
  dismissed: boolean;
  reviewed_by_admin_id?: string;
  created_at: string;
}

// ============ API RESPONSE TYPES ============

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

// ============ ODDS CALCULATION TYPES ============

export interface OddsCalculation {
  odds_player_a: number;
  odds_player_b: number;
  implied_prob_a: number;
  implied_prob_b: number;
  overround: number; // vigorish / vig
}

export interface BetCalculation {
  stake_usdc: number;
  odds: number;
  potential_payout: number;
  net_profit: number;
}