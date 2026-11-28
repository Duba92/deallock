use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};

declare_id!("3ftiEqxbQ5DJ4mvsL56LVxSXTR4qCKvTXBeBeUu8UFRw");

const TITLE_MAX_BYTES: usize = 64;
const DESCRIPTION_MAX_BYTES: usize = 256;
const MIN_AMOUNT_LAMPORTS: u64 = 1_000_000;
const MAX_AMOUNT_LAMPORTS: u64 = 1_000_000_000_000;
const MIN_DEADLINE_LEAD_SECONDS: i64 = 10 * 60;
const MAX_DEADLINE_LEAD_SECONDS: i64 = 365 * 24 * 60 * 60;

#[program]
pub mod deallock {
    use super::*;

    pub fn create_deal(
        ctx: Context<CreateDeal>,
        deal_id: u64,
        title: String,
        description: String,
        amount_lamports: u64,
        deadline: i64,
    ) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        validate_deal_terms(
            ctx.accounts.buyer.key(),
            ctx.accounts.seller.key(),
            &title,
            &description,
            amount_lamports,
            deadline,
            now,
        )?;

        let deal = &mut ctx.accounts.deal;
        deal.buyer = ctx.accounts.buyer.key();
        deal.seller = ctx.accounts.seller.key();
        deal.deal_id = deal_id;
        deal.title = title.trim().to_owned();
        deal.description = description.trim().to_owned();
        deal.amount_lamports = amount_lamports;
        deal.deadline = deadline;
        deal.created_at = now;
        deal.status = DealStatus::Pending;
        deal.bump = ctx.bumps.deal;

        let vault = &mut ctx.accounts.vault;
        vault.deal = deal.key();
        vault.bump = ctx.bumps.vault;

        emit!(DealCreated {
            deal: deal.key(),
            buyer: deal.buyer,
            seller: deal.seller,
            deal_id,
            amount_lamports,
            deadline,
        });

        Ok(())
    }

    pub fn fund_deal(ctx: Context<FundDeal>) -> Result<()> {
        validate_fundable_status(
            ctx.accounts.deal.status,
            ctx.accounts.deal.deadline,
            Clock::get()?.unix_timestamp,
        )?;

        let amount = ctx.accounts.deal.amount_lamports;
        let transfer = Transfer {
            from: ctx.accounts.buyer.to_account_info(),
            to: ctx.accounts.vault.to_account_info(),
        };
        system_program::transfer(
            CpiContext::new(ctx.accounts.system_program.to_account_info(), transfer),
            amount,
        )?;

        ctx.accounts.deal.status = DealStatus::Funded;
        emit!(DealFunded {
            deal: ctx.accounts.deal.key(),
            buyer: ctx.accounts.deal.buyer,
            amount_lamports: amount,
        });

        Ok(())
    }

    pub fn confirm_delivery(ctx: Context<ConfirmDelivery>) -> Result<()> {
        validate_confirm(
            ctx.accounts.deal.status,
            ctx.accounts.deal.seller,
            ctx.accounts.seller.key(),
            ctx.accounts.deal.deadline,
            Clock::get()?.unix_timestamp,
        )?;

        ctx.accounts.deal.status = DealStatus::DeliveryConfirmed;
        emit!(DealDeliveryConfirmed {
            deal: ctx.accounts.deal.key(),
            buyer: ctx.accounts.deal.buyer,
            seller: ctx.accounts.deal.seller,
            amount_lamports: ctx.accounts.deal.amount_lamports,
        });

        Ok(())
    }

    pub fn release_payment(ctx: Context<SettleDeal>) -> Result<()> {
        validate_release(
            ctx.accounts.deal.status,
            ctx.accounts.deal.buyer,
            ctx.accounts.buyer.key(),
        )?;

        let amount = ctx.accounts.deal.amount_lamports;
        transfer_from_vault(
            &ctx.accounts.vault.to_account_info(),
            &ctx.accounts.seller.to_account_info(),
            amount,
        )?;

        ctx.accounts.deal.status = DealStatus::Completed;
        emit!(DealReleased {
            deal: ctx.accounts.deal.key(),
            buyer: ctx.accounts.deal.buyer,
            seller: ctx.accounts.deal.seller,
            amount_lamports: amount,
        });

        Ok(())
    }

    pub fn refund_expired(ctx: Context<RefundDeal>) -> Result<()> {
        validate_refund(
            ctx.accounts.deal.status,
            ctx.accounts.deal.buyer,
            ctx.accounts.buyer.key(),
            ctx.accounts.deal.deadline,
            Clock::get()?.unix_timestamp,
        )?;

        let amount = ctx.accounts.deal.amount_lamports;
        transfer_from_vault(
            &ctx.accounts.vault.to_account_info(),
            &ctx.accounts.buyer.to_account_info(),
            amount,
        )?;

        ctx.accounts.deal.status = DealStatus::Refunded;
        emit!(DealRefunded {
            deal: ctx.accounts.deal.key(),
            buyer: ctx.accounts.deal.buyer,
            amount_lamports: amount,
        });

        Ok(())
    }
}

fn validate_deal_terms(
    buyer: Pubkey,
    seller: Pubkey,
    title: &str,
    description: &str,
    amount_lamports: u64,
    deadline: i64,
    now: i64,
) -> Result<()> {
    require!(buyer != seller, DealLockError::SellerIsBuyer);
    require!(!title.trim().is_empty(), DealLockError::EmptyTitle);
    require!(
        title.trim().len() <= TITLE_MAX_BYTES,
        DealLockError::TitleTooLong
    );
    require!(
        !description.trim().is_empty(),
        DealLockError::EmptyDescription
    );
    require!(
        description.trim().len() <= DESCRIPTION_MAX_BYTES,
        DealLockError::DescriptionTooLong
    );
    require!(
        (MIN_AMOUNT_LAMPORTS..=MAX_AMOUNT_LAMPORTS).contains(&amount_lamports),
        DealLockError::InvalidAmount
    );

    let lead_time = deadline
        .checked_sub(now)
        .ok_or(DealLockError::InvalidDeadline)?;
    require!(
        (MIN_DEADLINE_LEAD_SECONDS..=MAX_DEADLINE_LEAD_SECONDS).contains(&lead_time),
        DealLockError::InvalidDeadline
    );

    Ok(())
}

fn validate_fundable_status(status: DealStatus, deadline: i64, now: i64) -> Result<()> {
    require!(status == DealStatus::Pending, DealLockError::InvalidStatus);
    require!(now <= deadline, DealLockError::FundingDeadlinePassed);
    Ok(())
}

fn validate_confirm(status: DealStatus, seller: Pubkey, signer: Pubkey, deadline: i64, now: i64) -> Result<()> {
    require!(status == DealStatus::Funded, DealLockError::InvalidStatus);
    require!(seller == signer, DealLockError::Unauthorized);
    require!(now <= deadline, DealLockError::DeliveryDeadlinePassed);
    Ok(())
}

fn validate_release(status: DealStatus, buyer: Pubkey, signer: Pubkey) -> Result<()> {
    require!(
        status == DealStatus::DeliveryConfirmed,
        DealLockError::InvalidStatus
    );
    require!(buyer == signer, DealLockError::Unauthorized);
    Ok(())
}

fn validate_refund(
    status: DealStatus,
    buyer: Pubkey,
    signer: Pubkey,
    deadline: i64,
    now: i64,
) -> Result<()> {
    require!(status == DealStatus::Funded, DealLockError::InvalidStatus);
    require!(buyer == signer, DealLockError::Unauthorized);
    require!(now > deadline, DealLockError::DeadlineNotPassed);
    Ok(())
}

fn transfer_from_vault(vault: &AccountInfo, recipient: &AccountInfo, amount: u64) -> Result<()> {
    let vault_balance = vault.lamports();
    let recipient_balance = recipient.lamports();
    let remaining = vault_balance
        .checked_sub(amount)
        .ok_or(DealLockError::InsufficientVaultBalance)?;
    let recipient_balance = recipient_balance
        .checked_add(amount)
        .ok_or(DealLockError::ArithmeticOverflow)?;

    **vault.try_borrow_mut_lamports()? = remaining;
    **recipient.try_borrow_mut_lamports()? = recipient_balance;
    Ok(())
}

#[derive(Accounts)]
#[instruction(deal_id: u64)]
pub struct CreateDeal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(constraint = seller.key() != buyer.key() @ DealLockError::SellerIsBuyer)]
    pub seller: SystemAccount<'info>,
    #[account(
        init,
        payer = buyer,
        space = Deal::SPACE,
        seeds = [b"deal", buyer.key().as_ref(), deal_id.to_le_bytes().as_ref()],
        bump
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        init,
        payer = buyer,
        space = Vault::SPACE,
        seeds = [b"vault", deal.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct FundDeal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        has_one = buyer,
        seeds = [b"deal", buyer.key().as_ref(), deal.deal_id.to_le_bytes().as_ref()],
        bump = deal.bump
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        mut,
        seeds = [b"vault", deal.key().as_ref()],
        bump = vault.bump,
        has_one = deal
    )]
    pub vault: Account<'info, Vault>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ConfirmDelivery<'info> {
    #[account(has_one = buyer)]
    pub buyer: SystemAccount<'info>,
    #[account(has_one = seller)]
    pub seller: Signer<'info>,
    #[account(
        mut,
        seeds = [b"deal", buyer.key().as_ref(), deal.deal_id.to_le_bytes().as_ref()],
        bump = deal.bump
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        seeds = [b"vault", deal.key().as_ref()],
        bump = vault.bump,
        has_one = deal
    )]
    pub vault: Account<'info, Vault>,
}

#[derive(Accounts)]
pub struct SettleDeal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(mut)]
    pub seller: SystemAccount<'info>,
    #[account(
        mut,
        has_one = buyer,
        has_one = seller,
        seeds = [b"deal", buyer.key().as_ref(), deal.deal_id.to_le_bytes().as_ref()],
        bump = deal.bump
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        mut,
        seeds = [b"vault", deal.key().as_ref()],
        bump = vault.bump,
        has_one = deal,
        close = buyer
    )]
    pub vault: Account<'info, Vault>,
}

#[derive(Accounts)]
pub struct RefundDeal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        has_one = buyer,
        seeds = [b"deal", buyer.key().as_ref(), deal.deal_id.to_le_bytes().as_ref()],
        bump = deal.bump
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        mut,
        seeds = [b"vault", deal.key().as_ref()],
        bump = vault.bump,
        has_one = deal,
        close = buyer
    )]
    pub vault: Account<'info, Vault>,
}

#[account]
pub struct Deal {
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub deal_id: u64,
    pub title: String,
    pub description: String,
    pub amount_lamports: u64,
    pub deadline: i64,
    pub created_at: i64,
    pub status: DealStatus,
    pub bump: u8,
}

impl Deal {
    pub const SPACE: usize = 8 + 32 + 32 + 8 + (4 + TITLE_MAX_BYTES) + (4 + DESCRIPTION_MAX_BYTES)
        + 8 + 8 + 8 + 1 + 1;
}

#[account]
pub struct Vault {
    pub deal: Pubkey,
    pub bump: u8,
}

impl Vault {
    pub const SPACE: usize = 8 + 32 + 1;
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, Debug, PartialEq, Eq)]
pub enum DealStatus {
    Pending,
    Funded,
    Completed,
    Refunded,
    DeliveryConfirmed,
}

#[event]
pub struct DealCreated {
    pub deal: Pubkey,
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub deal_id: u64,
    pub amount_lamports: u64,
    pub deadline: i64,
}

#[event]
pub struct DealFunded {
    pub deal: Pubkey,
    pub buyer: Pubkey,
    pub amount_lamports: u64,
}

#[event]
pub struct DealDeliveryConfirmed {
    pub deal: Pubkey,
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub amount_lamports: u64,
}

#[event]
pub struct DealReleased {
    pub deal: Pubkey,
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub amount_lamports: u64,
}

#[event]
pub struct DealRefunded {
    pub deal: Pubkey,
    pub buyer: Pubkey,
    pub amount_lamports: u64,
}

#[error_code]
pub enum DealLockError {
    #[msg("Buyer and seller must be different wallets.")]
    SellerIsBuyer,
    #[msg("Title cannot be empty.")]
    EmptyTitle,
    #[msg("Title exceeds 64 UTF-8 bytes.")]
    TitleTooLong,
    #[msg("Description cannot be empty.")]
    EmptyDescription,
    #[msg("Description exceeds 256 UTF-8 bytes.")]
    DescriptionTooLong,
    #[msg("Amount must be between 0.001 and 1000 SOL.")]
    InvalidAmount,
    #[msg("Deadline must be between 10 minutes and 365 days from creation.")]
    InvalidDeadline,
    #[msg("Deal is in the wrong state for this instruction.")]
    InvalidStatus,
    #[msg("An expired deal cannot be funded.")]
    FundingDeadlinePassed,
    #[msg("Seller must confirm delivery before the deadline.")]
    DeliveryDeadlinePassed,
    #[msg("Only the original buyer or seller can perform this action.")]
    Unauthorized,
    #[msg("Refunds are only available after the deadline.")]
    DeadlineNotPassed,
    #[msg("Escrow vault does not contain the agreed amount.")]
    InsufficientVaultBalance,
    #[msg("Escrow vault is not owned by this program.")]
    InvalidVaultOwner,
    #[msg("Payment recipient is not a system wallet.")]
    InvalidRecipientOwner,
    #[msg("Lamport arithmetic overflow.")]
    ArithmeticOverflow,
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOW: i64 = 1_800_000_000;

    #[test]
    fn accepts_terms_at_inclusive_limits() {
        let buyer = Pubkey::new_unique();
        let seller = Pubkey::new_unique();
        assert!(validate_deal_terms(
            buyer,
            seller,
            &"t".repeat(TITLE_MAX_BYTES),
            &"d".repeat(DESCRIPTION_MAX_BYTES),
            MIN_AMOUNT_LAMPORTS,
            NOW + MIN_DEADLINE_LEAD_SECONDS,
            NOW,
        )
        .is_ok());
        assert!(validate_deal_terms(
            buyer,
            seller,
            "title",
            "description",
            MAX_AMOUNT_LAMPORTS,
            NOW + MAX_DEADLINE_LEAD_SECONDS,
            NOW,
        )
        .is_ok());
    }

    #[test]
    fn rejects_invalid_terms_and_utf8_byte_overflow() {
        let buyer = Pubkey::new_unique();
        let seller = Pubkey::new_unique();
        let valid = || {
            validate_deal_terms(
                buyer,
                seller,
                "title",
                "description",
                MIN_AMOUNT_LAMPORTS,
                NOW + MIN_DEADLINE_LEAD_SECONDS,
                NOW,
            )
        };

        assert!(valid().is_ok());
        assert!(validate_deal_terms(buyer, buyer, "title", "description", MIN_AMOUNT_LAMPORTS, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, " ", "description", MIN_AMOUNT_LAMPORTS, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, &"\u{00e9}".repeat(33), "description", MIN_AMOUNT_LAMPORTS, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, "title", &"d".repeat(DESCRIPTION_MAX_BYTES + 1), MIN_AMOUNT_LAMPORTS, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, "title", "description", MIN_AMOUNT_LAMPORTS - 1, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, "title", "description", MAX_AMOUNT_LAMPORTS + 1, NOW + MIN_DEADLINE_LEAD_SECONDS, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, "title", "description", MIN_AMOUNT_LAMPORTS, NOW + MIN_DEADLINE_LEAD_SECONDS - 1, NOW).is_err());
        assert!(validate_deal_terms(buyer, seller, "title", "description", MIN_AMOUNT_LAMPORTS, NOW + MAX_DEADLINE_LEAD_SECONDS + 1, NOW).is_err());
    }

    #[test]
    fn funds_pending_then_confirm_then_release_by_buyer() {
        let buyer = Pubkey::new_unique();
        let seller = Pubkey::new_unique();
        let stranger = Pubkey::new_unique();
        let deadline = NOW + 100;
        assert!(validate_fundable_status(DealStatus::Pending, deadline, NOW).is_ok());
        assert!(validate_fundable_status(DealStatus::Funded, deadline, NOW).is_err());
        assert!(validate_fundable_status(DealStatus::Pending, deadline, deadline + 1).is_err());
        assert!(validate_confirm(DealStatus::Funded, seller, seller, deadline, NOW).is_ok());
        assert!(validate_confirm(DealStatus::Funded, seller, stranger, deadline, NOW).is_err());
        assert!(validate_confirm(DealStatus::Funded, seller, seller, deadline, deadline + 1).is_err());
        assert!(validate_confirm(DealStatus::Pending, seller, seller, deadline, NOW).is_err());
        assert!(validate_release(DealStatus::DeliveryConfirmed, buyer, buyer).is_ok());
        assert!(validate_release(DealStatus::DeliveryConfirmed, buyer, stranger).is_err());
        assert!(validate_release(DealStatus::Funded, buyer, buyer).is_err());
        assert!(validate_release(DealStatus::Pending, buyer, buyer).is_err());
        assert!(validate_release(DealStatus::Completed, buyer, buyer).is_err());
    }

    #[test]
    fn refund_requires_original_buyer_and_strictly_expired_deadline() {
        let buyer = Pubkey::new_unique();
        let stranger = Pubkey::new_unique();
        let deadline = NOW + 100;
        assert!(validate_refund(DealStatus::Funded, buyer, buyer, deadline, deadline + 1).is_ok());
        assert!(validate_refund(DealStatus::Funded, buyer, stranger, deadline, deadline + 1).is_err());
        assert!(validate_refund(DealStatus::Funded, buyer, buyer, deadline, deadline).is_err());
        assert!(validate_refund(DealStatus::Funded, buyer, buyer, deadline, deadline - 1).is_err());
        assert!(validate_refund(DealStatus::Completed, buyer, buyer, deadline, deadline + 1).is_err());
    }
}