import { app } from '../server/index'

const metadataResponse = await app.request('/api/metadata/bc098-smoke')
if (!metadataResponse.ok) {
  throw new Error(`metadata route returned ${metadataResponse.status}`)
}

const metadata = await metadataResponse.json()
if (metadata.symbol !== 'BCAMP' || typeof metadata.image !== 'string') {
  throw new Error('metadata route returned an unexpected asset shape')
}

const mediaResponse = await app.request('/api/media/bc098-smoke')
const media = await mediaResponse.text()
if (!mediaResponse.ok || !media.includes('<svg') || !media.includes('BeastCamp')) {
  throw new Error('media route did not return BeastCamp SVG')
}

const verifyResponse = await app.request('/api/verify')
const verify = await verifyResponse.json()
if (!verifyResponse.ok || verify.verifier !== 'beastcamp098') {
  throw new Error('verify route did not return verifier identity')
}

const packageJson = await Bun.file('package.json').json()
for (const dependency of ['@wallet-ui/react', '@solana/kit', '@obrera/mpl-core-kit-lib']) {
  if (!packageJson.dependencies?.[dependency]) {
    throw new Error(`missing required dependency ${dependency}`)
  }
}

console.log('smoke ok: metadata, media, verifier, and required dependencies are present')
