import type { CampOutcome } from '@/beastcamp/lib/simulation'

import { type CompanionArchetype } from '@/beastcamp/data/archetypes'
import { svgDataUri } from '@/beastcamp/lib/art'
import { StatMeter } from '@/beastcamp/ui/stat-meter'
import { Badge } from '@/core/ui/badge'

export function CompanionPreview({
  archetype,
  outcome,
  svg,
}: {
  archetype: CompanionArchetype
  outcome: CampOutcome
  svg: string
}) {
  return (
    <section className="rounded-md border border-white/10 bg-slate-950/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Asset Preview</h2>
          <p className="text-sm text-slate-400">{archetype.campTrait}</p>
        </div>
        <Badge className="shrink-0 border-white/10 bg-white/10 text-slate-100" variant="outline">
          {outcome.rarity}
        </Badge>
      </div>
      <img
        alt={`${archetype.name} generated SVG preview`}
        className="mt-4 aspect-square w-full rounded-md border border-white/10 bg-slate-900 object-cover"
        src={svgDataUri(svg)}
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatMeter label="Agility" value={outcome.stats.agility} />
        <StatMeter label="Bond" value={outcome.stats.bond} />
        <StatMeter label="Guard" value={outcome.stats.guard} />
        <StatMeter label="Spirit" value={outcome.stats.spirit} />
        <StatMeter className="col-span-2" label="Stamina" value={outcome.stats.stamina} />
      </div>
    </section>
  )
}
