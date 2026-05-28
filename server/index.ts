import { Hono } from 'hono'
import { serveStatic } from 'hono/bun'

import { buildServerAsset, normalizeBaseUrl } from '../src/beastcamp/lib/metadata'

const app = new Hono()

function publicBaseUrl() {
  return normalizeBaseUrl(process.env.PUBLIC_BASE_URL ?? process.env.VITE_PUBLIC_BASE_URL ?? 'http://localhost:3000')
}

app.get('/api/health', (context) =>
  context.json({
    app: 'BeastCamp',
    build: '098',
    ok: true,
  }),
)

app.get('/api/metadata/:id', (context) => {
  const id = context.req.param('id')
  const { metadata } = buildServerAsset(id, publicBaseUrl())
  return context.json(metadata, 200, {
    'Cache-Control': 'public, max-age=300',
  })
})

app.get('/api/media/:id', (context) => {
  const id = context.req.param('id')
  const { svg } = buildServerAsset(id, publicBaseUrl())
  return context.body(svg, 200, {
    'Cache-Control': 'public, max-age=300',
    'Content-Type': 'image/svg+xml; charset=utf-8',
  })
})

app.get('/api/verify', async (context) => {
  const signature = context.req.query('signature')
  if (!signature) {
    return context.json({
      ok: true,
      requirement: 'Provide ?signature=... to verify a submitted devnet transaction.',
      verifier: 'beastcamp098',
    })
  }

  const response = await fetch('https://api.devnet.solana.com', {
    body: JSON.stringify({
      id: 'beastcamp098',
      jsonrpc: '2.0',
      method: 'getSignatureStatuses',
      params: [[signature], { searchTransactionHistory: true }],
    }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  })
  const payload = await response.json()
  return context.json({
    ok: response.ok,
    signature,
    status: payload,
  })
})

app.get('/assets/*', serveStatic({ root: './dist' }))
app.get('/vite.svg', serveStatic({ path: './dist/vite.svg' }))
app.get('*', serveStatic({ path: './dist/index.html' }))

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3000)
  const server = Bun.serve({ fetch: app.fetch, port })
  console.log(`BeastCamp server listening on ${server.url}`)
}

export { app }
