//! # Error Codes
//!
//! This module defines all custom error codes used by the solana program.
//! Each error provides a descriptive message explaining what went wrong
//! during program execution.
use anchor_lang::prelude::*;

#[error_code]
pub enum ErrorCode {
    #[msg("Insufficient token balance in user's account")]
    InsufficientUserBalance,

    #[msg("Failed to create a collection")]
    FailedCollectionCreation,

    #[msg("Failed to create an asset")]
    FailedAssetCreation,
}
