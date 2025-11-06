//! # Core NFT Blueprint
//!
//! This Anchor program serves as a blueprint for creating and managing Metaplex Core NFTs
//! on the Solana blockchain. It demonstrates how to interact with the Metaplex Core program
//! to create collections and assets with proper error handling and account validation.
//!
//! ## Features
//!
//! - Create Core Collections with metadata
//! - Create Core Assets within collections
//! - Integration with Metaplex Core program
//! - Comprehensive error handling
//! - Type-safe account validation

use anchor_lang::prelude::*;

pub mod errors;
pub mod handlers;
use handlers::*;

declare_id!("abWD3uPq7JQfdNN483CGFQeABn81x9cdJJY3yHEGsRX");

/// Main program module containing all instruction handlers
///
/// This module defines the entry points for the smart contract, providing
/// functionality to create Core Collections and Core Assets using Metaplex Core.
#[program]
pub mod core_nft_blueprint {
    use super::*;

    /// Creates a new Core Collection on the Metaplex Core program
    ///
    /// This instruction initializes a new NFT collection that can contain multiple assets.
    /// Collections serve as containers for organizing related NFTs and can have their own
    /// metadata including name and URI pointing to off-chain data.
    ///
    /// # Arguments
    ///
    /// * `ctx` - Context containing all required accounts for collection creation
    /// * `args` - Metadata arguments containing name and URI for the collection
    ///
    /// # Accounts Required
    ///
    /// * `collection` - The collection account to be created (must be a signer)
    /// * `update_authority` - Optional account that can update the collection metadata
    /// * `payer` - Account paying for the transaction fees and rent
    /// * `system_program` - Solana System Program
    /// * `mpl_core_program` - Metaplex Core Program
    ///
    /// # Errors
    ///
    /// Returns `FailedCollectionCreation` if the Metaplex Core program fails to create the collection
    pub fn create_core_collection(
        ctx: Context<CreateCollection>,
        args: MetadataCreationArgs,
    ) -> Result<()> {
        handlers::collection::create_core_collection(ctx, args)
    }

    /// Creates a new Core Asset within a collection
    ///
    /// This instruction creates an individual NFT asset that can optionally belong to a collection.
    /// Assets represent the actual NFTs that users can own, trade, and interact with.
    /// Each asset has its own metadata and can be associated with a collection for organization.
    ///
    /// # Arguments
    ///
    /// * `ctx` - Context containing all required accounts for asset creation
    /// * `args` - Metadata arguments containing name and URI for the asset
    ///
    /// # Accounts Required
    ///
    /// * `asset` - The asset account to be created (must be a signer)
    /// * `collection` - Optional collection this asset belongs to
    /// * `authority` - Optional authority that can manage the asset
    /// * `payer` - Account paying for the transaction fees and rent
    /// * `owner` - Optional initial owner of the asset
    /// * `update_authority` - Optional account that can update the asset metadata
    /// * `system_program` - Solana System Program
    /// * `mpl_core_program` - Metaplex Core Program
    ///
    /// # Errors
    ///
    /// Returns `FailedAssetCreation` if the Metaplex Core program fails to create the asset
    pub fn create_core_asset(ctx: Context<CreateAsset>, args: MetadataCreationArgs) -> Result<()> {
        handlers::create_core_asset(ctx, args)
    }
}
