import { mplCore } from '@metaplex-foundation/mpl-core'
import {
  createGenericFile,
  signerIdentity,
  sol,
  createSignerFromKeypair,
} from '@metaplex-foundation/umi'
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { irysUploader } from '@metaplex-foundation/umi-uploader-irys'
import fs from 'fs'
import path from 'path'

import {
  address,
  Blockhash,
  createSolanaClient,
  createTransaction,
  generateKeyPairSigner,
  Instruction,
  KeyPairSigner,
  signTransactionMessageWithSigners,
} from 'gill'
import { describe, it, expect } from 'vitest'

import { MPL_CORE_PROGRAM_ID } from "@metaplex-foundation/mpl-core";

// @ts-ignore error TS2307 suggest setting `moduleResolution` but this is already configured
import { loadKeypairSignerFromFile } from 'gill/node'
import { getCreateCoreAssetInstruction, getCreateCoreCollectionInstruction } from '../dist/js-client'

const { rpc, sendAndConfirmTransaction } = createSolanaClient({ urlOrMoniker: process.env.ANCHOR_PROVIDER_URL! || 'https://api.devnet.solana.com' })

const umi = createUmi('https://api.devnet.solana.com')
  .use(mplCore())
  .use(
    irysUploader({
      address: 'https://devnet.irys.xyz',
    })
  );

describe('core-nft-blueprint', async () => {
  let payer: KeyPairSigner
  let collection: KeyPairSigner

  const walletPath = process.env.ANCHOR_WALLET || '~/.config/solana/id.json'
  payer = await loadKeypairSignerFromFile(walletPath)

  const resolvedWalletPath = walletPath.replace(/^~\//, `${process.env.HOME}/`)
  const secret = JSON.parse(fs.readFileSync(resolvedWalletPath, 'utf8'))
  const umiKeypair = umi.eddsa.createKeypairFromSecretKey(new Uint8Array(secret))
  const umiSigner = createSignerFromKeypair(umi, umiKeypair)
  umi.use(signerIdentity(umiSigner))

  // Attempt airdrop only if balance is low; tolerate devnet faucet 429s
  try {
    const currentBalance = await umi.rpc.getBalance(umi.identity.publicKey)
    if (currentBalance < sol(0.2)) {
      console.log('Balance low, attempting devnet airdrop of 0.2 SOL...')
      await umi.rpc.airdrop(umi.identity.publicKey, sol(0.2))
    }
  } catch (err) {
    console.warn('Airdrop skipped/failed (possibly rate-limited). Proceeding assuming wallet is funded.')
  }
  
  // Get the image URI using helper function
  const nftImageUri = await createImageUri('nft');
  const collectionImageUri = await createImageUri('collection');
 
  //
  // ** Upload Metadata to Arweave **
  //
  const nftMetadata = {
    name: 'Plunge #1',
    description: 'One of many...',
    image: nftImageUri,
    external_url: 'https://github.com/kabir-fx/Core-NFT-Blueprint',
    attributes: [
      {
        trait_type: 'Year',
        value: '2025',
      },
    ],
    properties: {
      files: [
        {
          uri: nftImageUri,
          type: 'image/png',
        },
      ],
      category: 'image',
    },
  }

  // Call upon umi's `uploadJson` function to upload our metadata to Arweave via Irys.
  console.log('Uploading NFT Metadata...')
  const nftMetadataUri = await umi.uploader.uploadJson(nftMetadata).catch((err) => {
    throw new Error(err)
  });

  const collectionMetadata = {
    name: "Kabir's Winter Collection",
    description: "Created as a part of Turbine's Builders program",
    image: collectionImageUri,
    external_url: 'https://github.com/kabir-fx',
    attributes: [
      {
        trait_type: 'Arc',
        value: 'Winter',
      },
    ],
    properties: {
      files: [
        {
          uri: collectionImageUri,
          type: 'image/png',
        },
      ],
      category: 'image',
    },
  }

  // Call upon umi's `uploadJson` function to upload our metadata for collection as well.
  console.log('Uploading Collection Metadata...')
  const collectionMetadataUri = await umi.uploader.uploadJson(collectionMetadata).catch((err) => {
    throw new Error(err)
  });

  it("should create a collection", async () => {
    expect.assertions(1);

    collection = await generateKeyPairSigner();

    const ix = getCreateCoreCollectionInstruction({
      collection,
      payer,
      updateAuthority: address(umi.identity.publicKey),
      systemProgram: address('11111111111111111111111111111111'),
      mplCoreProgram: address(MPL_CORE_PROGRAM_ID),
      args: {
        name: "Kabir's Collection",
        uri: collectionMetadataUri,
      }
    });

    console.log(ix);

    // ACT
    const sx = await sendAndConfirm({ ix, payer })

    // ASSERT
    expect(sx).toBeDefined()
    console.log('Transaction signature:', sx)

  })
  it('should create an asset', async () => {

    // ARRANGE
    expect.assertions(1)

    let asset = await generateKeyPairSigner();

    const ix = getCreateCoreAssetInstruction({
      asset: asset,
      collection: collection.address,
      authority: undefined,
      payer: payer,
      owner: undefined,
      updateAuthority: undefined,
      systemProgram: address('11111111111111111111111111111111'),
      mplCoreProgram: address(MPL_CORE_PROGRAM_ID),
      args: {
        name: "Kabir's Winter Collection #1",
        uri: nftMetadataUri,
      }
    });

    console.log(ix);

    // ACT
    const signature = await sendAndConfirm({ ix, payer })

    // ASSERT
    expect(signature).toBeDefined()
    console.log('Transaction signature:', signature)

    // Log out the signature and the links to the transaction and the NFT.
    console.log('\nNFT Created')
    console.log('View Transaction on Solana Explorer')
    console.log(`https://explorer.solana.com/tx/${signature}?cluster=devnet`)
    console.log('\n')
    console.log('View NFT on Metaplex Explorer')
    console.log(`https://core.metaplex.com/explorer/${asset.address}?env=devnet`)
  })
})

// Helper function to keep the tests DRY
let latestBlockhash: Awaited<ReturnType<typeof getLatestBlockhash>> | undefined
async function getLatestBlockhash(): Promise<Readonly<{ blockhash: Blockhash; lastValidBlockHeight: bigint }>> {
  if (latestBlockhash) {
    return latestBlockhash
  }
  return await rpc
    .getLatestBlockhash()
    .send()
    .then(({ value }) => value)
}
async function sendAndConfirm({ ix, payer }: { ix: Instruction; payer: KeyPairSigner }) {
  const tx = createTransaction({
    feePayer: payer,
    instructions: [ix],
    version: 'legacy',
    latestBlockhash: await getLatestBlockhash(),
  })
  const signedTransaction = await signTransactionMessageWithSigners(tx)
  return await sendAndConfirmTransaction(signedTransaction)
}

async function createImageUri(imageName: string): Promise<string> {
  // Read the image stored locally
  const imageFile = fs.readFileSync(
    path.join(__dirname, '..', `/assets/${imageName}.png`)
  )

  // Use `createGenericFile` to transform the file into a `GenericFile` type
  // that umi can understand.
  const umiImageFile = createGenericFile(imageFile, `${imageName}.png`, {
    tags: [{ name: 'Content-Type', value: 'image/png' }],
  })

  console.log(`Uploading Image ${imageName}...`)
  
  // Here we upload the image to Arweave via Irys and we get returned a uri
  // address where the file is located.
  const imageUri = await umi.uploader
    .upload([umiImageFile])
    .catch((err) => {
      console.log(`Failed to upload image - ${imageName}`)
      throw new Error(err)
    })

  console.log(`${imageName} imageUri: ` + imageUri[0])

  return imageUri[0]
}
