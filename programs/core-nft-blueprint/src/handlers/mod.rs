//! # Instruction Handlers
//!
//! This module contains all the instruction handlers for the Solana program.
//! Each submodule handles a specific aspect of NFT creation functionality.
//!
//! ## Modules
//!
//! - `collection`: Contains the collection initialization logic
//! - `core_asset`: Contains the asset initialization logic
//! - `shared_metadata_args`: Contains common struct used for metadata args by both collections and assets

pub mod collection;
pub use collection::*;

pub mod core_asset;
pub use core_asset::*;

pub mod shared_metadata_args;
pub use shared_metadata_args::*;
