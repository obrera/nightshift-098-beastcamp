import { useWalletUi, useWalletUiSigner } from '@wallet-ui/react'
import { CheckCircle2, ExternalLink, ShieldCheck, Wallet } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import type { BeastCampMetadata } from '@/beastcamp/lib/metadata'

import { mintBeastCampCoreAsset } from '@/beastcamp/solana/mint-core-asset'
import { Button } from '@/core/ui/button'
import { useSolanaClient } from '@/solana/data-access/use-solana-client'
import { SolanaUiWalletDropdown } from '@/solana/ui/solana-ui-wallet-dropdown'

export function MintPanel({ metadata, metadataUri }: { metadata: BeastCampMetadata; metadataUri: string }) {
  const { account, cluster, connected } = useWalletUi()

  return (
    <section className="rounded-md border border-lime-300/20 bg-lime-300/5 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Wallet-Signed Mint</h2>
          <p className="text-sm text-slate-400">Mints a devnet MPL Core asset with this camp metadata URI.</p>
        </div>
        <SolanaUiWalletDropdown className="h-9 w-full sm:w-56" />
      </div>
      <div className="mt-4 rounded-md border border-white/10 bg-slate-950/70 p-3 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-lime-300" />
          <span className="truncate">{metadataUri}</span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Wallet className="size-4 text-cyan-300" />
          <span className="truncate">{connected ? account?.address : 'Connect a wallet to enable minting'}</span>
        </div>
      </div>
      {connected && account ? (
        <ConnectedMint account={account} clusterUrl={cluster.url} metadata={metadata} metadataUri={metadataUri} />
      ) : (
        <Button className="mt-4 h-9 w-full" disabled type="button">
          Connect wallet to mint
        </Button>
      )}
    </section>
  )
}

function ConnectedMint({
  account,
  clusterUrl,
  metadata,
  metadataUri,
}: {
  account: NonNullable<ReturnType<typeof useWalletUi>['account']>
  clusterUrl: string
  metadata: BeastCampMetadata
  metadataUri: string
}) {
  const client = useSolanaClient()
  const signer = useWalletUiSigner({ account })
  const [isMinting, setIsMinting] = useState(false)
  const [result, setResult] = useState<{ assetAddress: string; signature: string } | undefined>()

  async function mint() {
    setIsMinting(true)
    try {
      const nextResult = await mintBeastCampCoreAsset({
        client,
        metadataUri,
        name: metadata.name.slice(0, 32),
        walletSigner: signer,
      })
      setResult(nextResult)
      toast.success('BeastCamp companion minted on devnet.')
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      toast.error(message)
    } finally {
      setIsMinting(false)
    }
  }

  const explorer = result
    ? `https://explorer.solana.com/tx/${result.signature}?cluster=${clusterUrl.includes('devnet') ? 'devnet' : 'custom'}`
    : undefined

  return (
    <div className="mt-4 space-y-3">
      <Button className="h-9 w-full" disabled={isMinting} onClick={mint} type="button">
        {isMinting ? 'Waiting for wallet signature...' : 'Sign and Mint MPL Core Asset'}
      </Button>
      {result ? (
        <div className="rounded-md border border-lime-300/20 bg-slate-950/70 p-3 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-lime-200">
            <CheckCircle2 className="size-4" />
            Mint signature confirmed by wallet submission
          </div>
          <p className="mt-2 truncate">Asset: {result.assetAddress}</p>
          <p className="truncate">Signature: {result.signature}</p>
          {explorer ? (
            <a className="mt-2 inline-flex items-center gap-1 text-cyan-200 hover:text-cyan-100" href={explorer}>
              Explorer <ExternalLink className="size-3" />
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
