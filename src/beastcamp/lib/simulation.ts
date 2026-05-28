import {
  type ArchetypeId,
  campBlocks,
  campDays,
  type CompanionArchetype,
  companionArchetypes,
  type CompanionStats,
  type TrainingFocus,
  trainingFocuses,
} from '../data/archetypes'

export type CampOutcome = {
  bondRank: string
  fatigue: number
  growthScore: number
  mood: number
  notes: string[]
  rarity: 'Camp-Trained' | 'Elite Camp-Trained' | 'Mythic Camp-Trained'
  stats: CompanionStats
  stress: number
}

export type CampPlan = {
  archetypeId: ArchetypeId
  cadence: number
  keeperAddress?: string
  schedule: TrainingFocus[]
}

export type ScheduleBlock = {
  block: (typeof campBlocks)[number]
  day: (typeof campDays)[number]
  focus: TrainingFocus
  index: number
}

export function getArchetype(id: ArchetypeId) {
  return companionArchetypes.find((archetype) => archetype.id === id) ?? companionArchetypes[0]
}

export function scheduleToBlocks(schedule: TrainingFocus[]): ScheduleBlock[] {
  return schedule.slice(0, campDays.length * campBlocks.length).map((focus, index) => ({
    block: campBlocks[index % campBlocks.length],
    day: campDays[Math.floor(index / campBlocks.length)],
    focus,
    index,
  }))
}

export function simulateCamp(plan: CampPlan): CampOutcome {
  const archetype = getArchetype(plan.archetypeId)
  const stats: CompanionStats = { ...archetype.baseStats }
  let stamina = archetype.baseStats.stamina
  let mood = 72 + plan.cadence * 3
  let stress = 0
  let previous: TrainingFocus | undefined
  let stormCharge = 0

  for (const focus of plan.schedule) {
    const training = trainingFocuses[focus]
    const specialtyBoost = focus === archetype.specialty ? 1.2 : 1
    const repetitionPenalty = previous === focus && focus !== 'rest' ? 0.72 : 1
    const staminaPressure = stamina < 28 && focus !== 'rest' ? 0.62 : 1
    const quality = specialtyBoost * repetitionPenalty * staminaPressure * (0.88 + plan.cadence / 20)
    const stormBoost = stormCharge > 0 && focus !== 'rest' ? 1.16 : 1

    for (const [stat, value] of Object.entries(training.statWeights)) {
      const key = stat as keyof CompanionStats
      stats[key] = clamp(Math.round(stats[key] + value * quality * stormBoost), 0, 100)
    }

    if (archetype.id === 'emberlynx' && previous === 'agility' && focus === 'rest') {
      mood += 2
    }
    if (archetype.id === 'mistmantle' && focus === 'bond' && stress < 18) {
      stats.spirit = clamp(stats.spirit + 2, 0, 100)
    }
    if (archetype.id === 'stonehorn' && focus === 'guard' && plan.cadence >= 4) {
      stamina += 3
    }
    if (archetype.id === 'voltwing' && previous === 'spirit' && focus !== 'rest') {
      stormCharge = 1
    } else if (focus === 'spirit') {
      stormCharge = 1
    } else {
      stormCharge = 0
    }

    stamina = clamp(stamina - training.staminaCost + (focus === 'rest' ? plan.cadence : -plan.cadence), 0, 100)
    mood = clamp(mood + (focus === 'rest' ? 5 : stamina < 24 ? -6 : 1) - (previous === focus ? 3 : 0), 0, 100)
    stress = clamp(stress + (focus === 'rest' ? -10 : training.staminaCost / 2 + plan.cadence), 0, 100)
    previous = focus
  }

  stats.stamina = Math.round((stats.stamina + stamina) / 2)
  const coreAverage = (stats.agility + stats.bond + stats.guard + stats.spirit + stats.stamina) / 5
  const growthScore = Math.round(coreAverage * 0.72 + mood * 0.2 - stress * 0.08)
  const rarity =
    growthScore >= 82 && mood >= 70 ? 'Mythic Camp-Trained' : growthScore >= 70 ? 'Elite Camp-Trained' : 'Camp-Trained'

  return {
    bondRank: stats.bond >= 82 ? 'Trusted Pair' : stats.bond >= 66 ? 'Reliable Pair' : 'New Pair',
    fatigue: 100 - stamina,
    growthScore,
    mood,
    notes: buildNotes(archetype, stats, mood, stress),
    rarity,
    stats,
    stress,
  }
}

function buildNotes(archetype: CompanionArchetype, stats: CompanionStats, mood: number, stress: number) {
  const topStat = (Object.entries(stats) as [keyof CompanionStats, number][]).sort((a, b) => b[1] - a[1])[0]
  return [
    `${archetype.name} finished strongest in ${topStat[0]}.`,
    mood > 72
      ? 'Camp morale stayed high enough for clean metadata attestation.'
      : 'Mood dipped; add rest before minting.',
    stress > 58
      ? 'Schedule is intense and produces a visibly battle-ready companion.'
      : 'Schedule leaves recovery room for future seasons.',
  ]
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
