import { getCreateV1Instruction } from '@obrera/mpl-core-kit-lib/generated'
import {
  appendTransactionMessageInstruction,
  assertIsTransactionMessageWithSingleSendingSigner,
  compileTransactionMessage,
  createTransactionMessage,
  generateKeyPairSigner,
  getBase58Decoder,
  getBase64Decoder,
  getCompiledTransactionMessageEncoder,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
  type TransactionMessageBytesBase64,
  type TransactionSendingSigner,
} from '@solana/kit'

import type { SolanaClient } from '@/solana/data-access/solana-client'

export type MintCoreAssetInput = {
  client: SolanaClient
  metadataUri: string
  name: string
  walletSigner: TransactionSendingSigner
}

export type MintCoreAssetResult = {
  assetAddress: string
  signature: string
}

export async function mintBeastCampCoreAsset({
  client,
  metadataUri,
  name,
  walletSigner,
}: MintCoreAssetInput): Promise<MintCoreAssetResult> {
  const asset = await generateKeyPairSigner()
  const { value: latestBlockhash } = await client.rpc.getLatestBlockhash({ commitment: 'confirmed' }).send()
  const createAssetInstruction = getCreateV1Instruction({
    asset,
    authority: walletSigner,
    name,
    owner: walletSigner.address,
    payer: walletSigner,
    updateAuthority: walletSigner.address,
    uri: metadataUri,
  })
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (transactionMessage) => setTransactionMessageFeePayerSigner(walletSigner, transactionMessage),
    (transactionMessage) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, transactionMessage),
    (transactionMessage) => appendTransactionMessageInstruction(createAssetInstruction, transactionMessage),
  )

  assertIsTransactionMessageWithSingleSendingSigner(message)

  const encodedMessage = getCompiledTransactionMessageEncoder().encode(compileTransactionMessage(message))
  const [{ value: balance }, { value: fee }] = await Promise.all([
    client.rpc.getBalance(walletSigner.address, { commitment: 'confirmed' }).send(),
    client.rpc
      .getFeeForMessage(getBase64Decoder().decode(encodedMessage) as TransactionMessageBytesBase64, {
        commitment: 'confirmed',
      })
      .send(),
  ])

  if (fee === null) {
    throw new Error('Unable to estimate a devnet fee for the Core mint transaction.')
  }
  if (balance < fee) {
    throw new Error('Connected wallet needs devnet SOL for rent and transaction fees.')
  }

  const signatureBytes = await signAndSendTransactionMessageWithSigners(message)
  const signature = getBase58Decoder().decode(signatureBytes)
  if (!signature) {
    throw new Error('Wallet submitted the transaction without returning a signature.')
  }

  return { assetAddress: asset.address, signature }
}
