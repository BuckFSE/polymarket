use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("HoopbetXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX");

#[program]
pub mod hoopbet {
    use super::*;

    // Initialize escrow account for a match
    pub fn initialize_match_escrow(
        ctx: Context<InitializeMatchEscrow>,
        match_id: String,
        player_a: Pubkey,
        player_b: Pubkey,
        admin: Pubkey,
    ) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;
        escrow.match_id = match_id;
        escrow.player_a = player_a;
        escrow.player_b = player_b;
        escrow.admin = admin;
        escrow.total_pool = 0;
        escrow.player_a_total = 0;
        escrow.player_b_total = 0;
        escrow.status = EscrowStatus::Open;
        escrow.winner = None;
        escrow.bump = ctx.bumps.escrow;

        Ok(())
    }

    // Place a bet into escrow
    pub fn place_bet(
        ctx: Context<PlaceBet>,
        amount: u64,
        player_choice: PlayerChoice,
    ) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;

        // Validate match is still accepting bets
        require!(
            escrow.status == EscrowStatus::Open,
            HoopbetError::BettingClosed
        );

        // Transfer USDC from user to escrow
        let transfer_instruction = Transfer {
            from: ctx.accounts.user_token_account.to_account_info(),
            to: ctx.accounts.escrow_token_account.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                transfer_instruction,
            ),
            amount,
        )?;

        // Update escrow state
        escrow.total_pool = escrow.total_pool.checked_add(amount).unwrap();

        match player_choice {
            PlayerChoice::PlayerA => {
                escrow.player_a_total = escrow.player_a_total.checked_add(amount).unwrap();
            }
            PlayerChoice::PlayerB => {
                escrow.player_b_total = escrow.player_b_total.checked_add(amount).unwrap();
            }
        }

        // Log bet event
        emit!(BetPlacedEvent {
            match_id: escrow.match_id.clone(),
            bettor: ctx.accounts.user.key(),
            amount,
            player_choice: match player_choice {
                PlayerChoice::PlayerA => "A".to_string(),
                PlayerChoice::PlayerB => "B".to_string(),
            },
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // Admin resolves match and distributes payouts
    pub fn resolve_match(
        ctx: Context<ResolveMatch>,
        winner: PlayerChoice,
        platform_fee_bps: u16, // basis points (e.g., 250 = 2.5%)
    ) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;

        // Verify admin
        require!(
            ctx.accounts.admin.key() == escrow.admin,
            HoopbetError::UnauthorizedAdmin
        );

        // Verify match is still open
        require!(
            escrow.status == EscrowStatus::Open,
            HoopbetError::MatchAlreadyResolved
        );

        // Update escrow status
        escrow.status = EscrowStatus::Resolved;
        escrow.winner = Some(winner.clone());

        // Calculate payouts
        let (winning_total, losing_total) = match winner {
            PlayerChoice::PlayerA => (escrow.player_a_total, escrow.player_b_total),
            PlayerChoice::PlayerB => (escrow.player_b_total, escrow.player_a_total),
        };

        let total_pool = escrow.total_pool;
        let platform_fee = (total_pool as u128)
            .checked_mul(platform_fee_bps as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;

        let payout_pool = total_pool.checked_sub(platform_fee).unwrap();

        // Each winner gets: (their_bet / total_winning_bets) * payout_pool
        escrow.payout_per_winning_unit = if winning_total > 0 {
            (payout_pool as u128)
                .checked_mul(1_000_000_000) // Scale for precision
                .unwrap()
                .checked_div(winning_total as u128)
                .unwrap()
        } else {
            0
        };

        // Transfer platform fee to admin wallet
        let seeds = &[
            b"escrow".as_ref(),
            escrow.match_id.as_bytes(),
            &[escrow.bump],
        ];
        let signer_seeds = &[&seeds[..]];

        if platform_fee > 0 {
            let transfer_instruction = Transfer {
                from: ctx.accounts.escrow_token_account.to_account_info(),
                to: ctx.accounts.admin_fee_account.to_account_info(),
                authority: escrow.to_account_info(),
            };

            token::transfer(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    transfer_instruction,
                    signer_seeds,
                ),
                platform_fee,
            )?;
        }

        emit!(MatchResolvedEvent {
            match_id: escrow.match_id.clone(),
            winner: match winner {
                PlayerChoice::PlayerA => "A".to_string(),
                PlayerChoice::PlayerB => "B".to_string(),
            },
            total_pool,
            platform_fee,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // User claims their payout
    pub fn claim_payout(ctx: Context<ClaimPayout>, amount_won: u64) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;

        require!(
            escrow.status == EscrowStatus::Resolved,
            HoopbetError::MatchNotResolved
        );

        require!(amount_won > 0, HoopbetError::InvalidPayoutAmount);

        // Calculate user's payout based on their bet
        let user_bet = if escrow.winner.as_ref().unwrap() == &PlayerChoice::PlayerA {
            // TODO: Fetch from database or event log
            0 // In production, track individual bets
        } else {
            0
        };

        let user_payout = (user_bet as u128)
            .checked_mul(escrow.payout_per_winning_unit)
            .unwrap()
            .checked_div(1_000_000_000)
            .unwrap() as u64;

        require!(user_payout >= amount_won, HoopbetError::InvalidPayoutAmount);

        // Transfer payout to user
        let seeds = &[
            b"escrow".as_ref(),
            escrow.match_id.as_bytes(),
            &[escrow.bump],
        ];
        let signer_seeds = &[&seeds[..]];

        let transfer_instruction = Transfer {
            from: ctx.accounts.escrow_token_account.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: escrow.to_account_info(),
        };

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                transfer_instruction,
                signer_seeds,
            ),
            amount_won,
        )?;

        emit!(PayoutClaimedEvent {
            match_id: escrow.match_id.clone(),
            user: ctx.accounts.user.key(),
            amount: amount_won,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    // Refund bets if match is cancelled
    pub fn refund_bets(ctx: Context<RefundBets>) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;

        require!(
            ctx.accounts.admin.key() == escrow.admin,
            HoopbetError::UnauthorizedAdmin
        );

        require!(
            escrow.status == EscrowStatus::Open,
            HoopbetError::MatchAlreadyResolved
        );

        escrow.status = EscrowStatus::Cancelled;

        // Transfer entire pool back to escrow token account
        // (individual refunds handled off-chain)

        emit!(MatchCancelledEvent {
            match_id: escrow.match_id.clone(),
            refund_amount: escrow.total_pool,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }
}

// ============ ACCOUNTS ============

#[derive(Accounts)]
#[instruction(match_id: String)]
pub struct InitializeMatchEscrow<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(
        init,
        payer = admin,
        space = 8 + 256 + 32 + 32 + 32 + 8 + 8 + 8 + 1 + 33 + 1 + 8,
        seeds = [b"escrow", match_id.as_bytes()],
        bump
    )]
    pub escrow: Account<'info, MatchEscrow>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PlaceBet<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(mut)]
    pub escrow: Account<'info, MatchEscrow>,

    #[account(mut)]
    pub user_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ResolveMatch<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(mut)]
    pub escrow: Account<'info, MatchEscrow>,

    #[account(mut)]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub admin_fee_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ClaimPayout<'info> {
    #[account(mut)]
    pub user: Signer<'info>,

    #[account(mut)]
    pub escrow: Account<'info, MatchEscrow>,

    #[account(mut)]
    pub user_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct RefundBets<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    #[account(mut)]
    pub escrow: Account<'info, MatchEscrow>,

    pub token_program: Program<'info, Token>,
}

// ============ STATE ============

#[account]
pub struct MatchEscrow {
    pub match_id: String,          // 256 bytes
    pub player_a: Pubkey,          // 32 bytes
    pub player_b: Pubkey,          // 32 bytes
    pub admin: Pubkey,             // 32 bytes
    pub total_pool: u64,           // 8 bytes
    pub player_a_total: u64,       // 8 bytes
    pub player_b_total: u64,       // 8 bytes
    pub status: EscrowStatus,      // 1 byte
    pub winner: Option<PlayerChoice>, // 33 bytes
    pub payout_per_winning_unit: u128, // 16 bytes
    pub bump: u8,                  // 1 byte
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum EscrowStatus {
    Open,
    Resolved,
    Cancelled,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum PlayerChoice {
    PlayerA,
    PlayerB,
}

// ============ EVENTS ============

#[event]
pub struct BetPlacedEvent {
    pub match_id: String,
    pub bettor: Pubkey,
    pub amount: u64,
    pub player_choice: String,
    pub timestamp: i64,
}

#[event]
pub struct MatchResolvedEvent {
    pub match_id: String,
    pub winner: String,
    pub total_pool: u64,
    pub platform_fee: u64,
    pub timestamp: i64,
}

#[event]
pub struct PayoutClaimedEvent {
    pub match_id: String,
    pub user: Pubkey,
    pub amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct MatchCancelledEvent {
    pub match_id: String,
    pub refund_amount: u64,
    pub timestamp: i64,
}

// ============ ERRORS ============

#[error_code]
pub enum HoopbetError {
    #[msg("Betting is closed for this match")]
    BettingClosed,

    #[msg("Only admin can resolve matches")]
    UnauthorizedAdmin,

    #[msg("Match has already been resolved")]
    MatchAlreadyResolved,

    #[msg("Match has not been resolved yet")]
    MatchNotResolved,

    #[msg("Invalid payout amount")]
    InvalidPayoutAmount,
}