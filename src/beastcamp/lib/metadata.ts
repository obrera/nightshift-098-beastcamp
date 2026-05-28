import { defaultSchedule, type TrainingFocus } from '../data/archetypes'
import { generateCompanionSvg } from './art'
import { type CampOutcome, type CampPlan, getArchetype, simulateCamp } from './simulation'

export const liveBaseUrl = 'https://beastcamp098.colmena.dev'

export type BeastCampMetadata = {
  attributes: { trait_type: string; value: number | string }[]
  description: string
  external_url: string
  image: string
  name: string
  properties: {
    category: 'image'
    files: { type: 'image/svg+xml'; uri: string }[]
    training: {
      cadence: number
      schedule: TrainingFocus[]
    }
  }
  symbol: 'BCAMP'
}

export function buildFallbackPlan(id: string): CampPlan {
  const seed = [...id].reduce((total, char) => total + char.charCodeAt(0), 0)
  const archetypes = ['emberlynx', 'mistmantle', 'stonehorn', 'voltwing'] as const
  return {
    archetypeId: archetypes[seed % archetypes.length],
    cadence: 3 + (seed % 3),
    schedule: defaultSchedule.map((focus, index) => (index % 5 === seed % 5 ? 'rest' : focus)),
  }
}

export function buildMetadata(plan: CampPlan, baseUrl = normalizeBaseUrl()): BeastCampMetadata {
  const archetype = getArchetype(plan.archetypeId)
  const outcome = simulateCamp(plan)
  const id = getMetadataId(plan)
  const image = `${baseUrl}/api/media/${id}`

  return {
    attributes: [
      { trait_type: 'Archetype', value: archetype.name },
      { trait_type: 'Rarity', value: outcome.rarity },
      { trait_type: 'Growth Score', value: outcome.growthScore },
      { trait_type: 'Mood', value: outcome.mood },
      { trait_type: 'Fatigue', value: outcome.fatigue },
      { trait_type: 'Agility', value: outcome.stats.agility },
      { trait_type: 'Bond', value: outcome.stats.bond },
      { trait_type: 'Guard', value: outcome.stats.guard },
      { trait_type: 'Spirit', value: outcome.stats.spirit },
      { trait_type: 'Stamina', value: outcome.stats.stamina },
      { trait_type: 'Bond Rank', value: outcome.bondRank },
      { trait_type: 'Keeper', value: plan.keeperAddress ?? 'Unclaimed Preview' },
    ],
    description: `A wallet-trained ${archetype.name} companion from BeastCamp build 098. Training outcome: ${outcome.rarity}.`,
    external_url: `${baseUrl}/?asset=${id}`,
    image,
    name: `BeastCamp ${archetype.name} #${id.slice(-5).toUpperCase()}`,
    properties: {
      category: 'image',
      files: [{ type: 'image/svg+xml', uri: image }],
      training: { cadence: plan.cadence, schedule: plan.schedule },
    },
    symbol: 'BCAMP',
  }
}

export function buildServerAsset(id: string, baseUrl: string) {
  const plan = decodeMetadataId(id) ?? buildFallbackPlan(id)
  const metadata = buildMetadata(plan, baseUrl)
  const outcome: CampOutcome = simulateCamp(plan)
  return { metadata, outcome, plan, svg: buildSvgForPlan(plan) }
}

export function buildSvgForPlan(plan: CampPlan) {
  const archetype = getArchetype(plan.archetypeId)
  const outcome = simulateCamp(plan)
  return generateCompanionSvg({ archetype, outcome, schedule: plan.schedule })
}

export function decodeMetadataId(id: string): CampPlan | undefined {
  if (!id.startsWith('bc098-')) {
    return undefined
  }

  try {
    const encoded = id.slice('bc098-'.length)
    const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const binary = globalThis.atob(padded)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as CampPlan
    if (!parsed.archetypeId || !Array.isArray(parsed.schedule) || typeof parsed.cadence !== 'number') {
      return undefined
    }
    return parsed
  } catch {
    return undefined
  }
}

export function getMetadataId(plan: CampPlan) {
  const payload = JSON.stringify({
    archetypeId: plan.archetypeId,
    cadence: plan.cadence,
    keeperAddress: plan.keeperAddress,
    schedule: plan.schedule,
  })
  const bytes = new TextEncoder().encode(payload)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return `bc098-${globalThis.btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}`
}

export function normalizeBaseUrl(baseUrl?: string) {
  const fallback = typeof window === 'undefined' ? 'http://localhost:3000' : window.location.origin
  return (baseUrl || import.meta.env?.VITE_PUBLIC_BASE_URL || fallback).replace(/\/$/, '')
}
