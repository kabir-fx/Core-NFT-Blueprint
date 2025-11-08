# Core NFT Blueprint

A Solana program blueprint for creating and managing Metaplex Core NFTs. This project demonstrates how to build, deploy, and interact with a smart contract that integrates with the Metaplex Core program to create NFT collections and individual assets.

![NFT](./assets/readme-nft-metaplex.png)

## Features

- **Create Core Collections**: Initialize NFT collections with metadata, update authorities, and organizational structure
- **Create Core Assets**: Mint individual NFTs within collections or as standalone assets
- **Metaplex Core Integration**: Leverages the official Metaplex Core program for robust NFT functionality
- **Type-Safe Client**: Auto-generated TypeScript/JavaScript client from Anchor IDL using Codama
- **Off-Chain Metadata**: Uploads images and metadata to Arweave via Irys for decentralized storage
- **Comprehensive Testing**: Vitest-based tests with real Solana devnet interactions
- **Error Handling**: Custom error codes and proper account validation

## Verifiable addresses (Devnet)
NFT Address: [FRA7M1NYjWJs8LRkt8qcrF9Gn659zmJSbnfnWeuEmoS7](https://core.metaplex.com/explorer/FRA7M1NYjWJs8LRkt8qcrF9Gn659zmJSbnfnWeuEmoS7?env=devnet)

Collection Address: [CZDwqC6ex6njsAcdSKww5f9GEkKCdTfUPk4Dx1QLd2xf](https://explorer.solana.com/address/CZDwqC6ex6njsAcdSKww5f9GEkKCdTfUPk4Dx1QLd2xf?cluster=devnet)

<p align="center">
  <img src="./assets/readme-nft.png" alt="NFT" width="49%" />
  <img src="./assets/readme-collection.png" alt="Collection" width="49%" />
</p>

## Prerequisites

- **Rust**: Latest stable version (via rustup)
- **Solana CLI**: `v1.18.4` or later
- **Anchor**: `v0.32.1`
- **Node.js**: `v18+` and Yarn
- **Solana Wallet**: Configured with devnet SOL (use `solana airdrop 1` if needed)

## Setup & Usage

> **Prerequisites:** Ensure you have Rust, Anchor framework, and Node.js installed. For local development, you'll need Solana CLI tools.

### 1. Clone the repository
```bash
git clone https://github.com/kabir-fx/Core-NFT-Blueprint.git
cd Core-NFT-Blueprint
```

### 2. Install dependencies

```bash
yarn install
```

### 3. Build the program

Build the Anchor program

```bash
anchor build
```

### 4. Deploy the contract

Deploy the program to Solana devnet.

```bash
anchor deploy
```

### 5. Create Codama client

Create TS components from your anchor smart contract.

```bash
yarn codama:run
```

### 6. Run tests

Test the smart contract functionality.

```bash
yarn test
```

## Project Structure

```
├── programs/core-nft-blueprint/                    # Rust smart contract
│   ├── src/
│   │   ├── lib.rs                                  # Main program logic
│   │   ├── errors.rs                               # Custom error definitions
│   │   └── handlers/                               # Instruction handlers
│   │       ├── collection_plugins.rs               # Collection plugins
│   │       ├── collection.rs                       # Collection creation logic
│   │       ├── core_asset.rs                       # Asset creation logic
│   │       ├── core_plugins.rs                     # Asset plugins
│   │       └── shared_metadata_args.rs             # Shared types
│   └── Cargo.toml                                  # Rust dependencies
├── tests/                                          # Vitest test suite
├── dist/js-client/                                 # Generated TypeScript client
├── assets/                                         # Sample images
├── create-codama-client.ts                         # Client generation script
├── Anchor.toml                                     # Anchor configuration
└── migrations/deploy.ts                            # Deployment migration
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and ensure tests pass: `yarn test`
4. Submit a pull request

## Acknowledgments

- Built with [Anchor Framework](https://www.anchor-lang.com/)
- Powered by [Metaplex Core](https://www.metaplex.com/)
- Off-chain storage via [Irys/Arweave](https://irys.xyz/)
- Client generation with [Codama](https://www.codama.idl/)
