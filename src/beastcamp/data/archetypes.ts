export type ArchetypeId = 'emberlynx' | 'mistmantle' | 'stonehorn' | 'voltwing'

export type CompanionArchetype = {
  accent: string
  baseStats: CompanionStats
  campTrait: string
  description: string
  id: ArchetypeId
  name: string
  palette: [string, string, string]
  silhouette: 'cat' | 'deer' | 'griffin' | 'manta'
  specialty: TrainingFocus
}

export type CompanionStats = {
  agility: number
  bond: number
  guard: number
  spirit: number
  stamina: number
}

export type TrainingFocus = 'agility' | 'bond' | 'guard' | 'rest' | 'spirit'

export const trainingFocuses: Record<
  TrainingFocus,
  {
    color: string
    label: string
    short: string
    staminaCost: number
    statWeights: Partial<Record<keyof CompanionStats, number>>
  }
> = {
  agility: {
    color: '#38bdf8',
    label: 'Trail Sprint',
    short: 'Sprint',
    staminaCost: 15,
    statWeights: { agility: 8, bond: 1, stamina: -8 },
  },
  bond: {
    color: '#f472b6',
    label: 'Trust Drill',
    short: 'Bond',
    staminaCost: 8,
    statWeights: { bond: 7, spirit: 2, stamina: -4 },
  },
  guard: {
    color: '#f59e0b',
    label: 'Ward Practice',
    short: 'Ward',
    staminaCost: 13,
    statWeights: { guard: 8, spirit: 1, stamina: -6 },
  },
  rest: {
    color: '#84cc16',
    label: 'Canopy Rest',
    short: 'Rest',
    staminaCost: -18,
    statWeights: { bond: 1, stamina: 14 },
  },
  spirit: {
    color: '#a78bfa',
    label: 'Signal Rite',
    short: 'Rite',
    staminaCost: 11,
    statWeights: { agility: 1, spirit: 8, stamina: -5 },
  },
}

export const companionArchetypes: CompanionArchetype[] = [
  {
    accent: '#ff6b35',
    baseStats: { agility: 54, bond: 40, guard: 34, spirit: 48, stamina: 70 },
    campTrait: 'Heat stride: sprint blocks recover 2 mood when followed by rest.',
    description: 'A fast, stubborn trail hunter that grows best with alternating exertion and trust work.',
    id: 'emberlynx',
    name: 'Ember Lynx',
    palette: ['#ff6b35', '#ffd166', '#27130b'],
    silhouette: 'cat',
    specialty: 'agility',
  },
  {
    accent: '#22d3ee',
    baseStats: { agility: 40, bond: 56, guard: 38, spirit: 52, stamina: 74 },
    campTrait: 'Mist read: bond blocks add extra spirit on low-stress days.',
    description: 'A patient marsh companion that mirrors its keeper and steadies the whole camp.',
    id: 'mistmantle',
    name: 'Mist Mantle',
    palette: ['#22d3ee', '#99f6e4', '#083344'],
    silhouette: 'manta',
    specialty: 'bond',
  },
  {
    accent: '#facc15',
    baseStats: { agility: 31, bond: 42, guard: 62, spirit: 42, stamina: 84 },
    campTrait: 'Stone patience: guard blocks lose less stamina during dense schedules.',
    description: 'A mountain-born defender that likes structure, heavy practice, and reliable recovery.',
    id: 'stonehorn',
    name: 'Stone Horn',
    palette: ['#facc15', '#a3a3a3', '#1c1917'],
    silhouette: 'deer',
    specialty: 'guard',
  },
  {
    accent: '#c084fc',
    baseStats: { agility: 47, bond: 36, guard: 36, spirit: 64, stamina: 68 },
    campTrait: 'Storm call: spirit blocks amplify the next non-rest block.',
    description: 'A charged sky scout tuned to ritual, bursts of discipline, and careful cooldowns.',
    id: 'voltwing',
    name: 'Volt Wing',
    palette: ['#c084fc', '#67e8f9', '#111827'],
    silhouette: 'griffin',
    specialty: 'spirit',
  },
]

export const defaultSchedule: TrainingFocus[] = [
  'agility',
  'bond',
  'rest',
  'guard',
  'spirit',
  'rest',
  'agility',
  'bond',
  'guard',
  'rest',
  'spirit',
  'bond',
  'guard',
  'rest',
  'agility',
  'spirit',
  'bond',
  'rest',
  'guard',
  'agility',
  'rest',
]

export const campDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export const campBlocks = ['Dawn', 'Midday', 'Dusk'] as const
