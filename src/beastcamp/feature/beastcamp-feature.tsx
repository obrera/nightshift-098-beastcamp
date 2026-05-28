import { useWalletUi } from '@wallet-ui/react'
import { Activity, BadgeCheck, Flame, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  type ArchetypeId,
  companionArchetypes,
  defaultSchedule,
  type TrainingFocus,
  trainingFocuses,
} from '@/beastcamp/data/archetypes'
import { buildMetadata, buildSvgForPlan, getMetadataId, liveBaseUrl } from '@/beastcamp/lib/metadata'
import { getArchetype, simulateCamp } from '@/beastcamp/lib/simulation'
import { CompanionPreview } from '@/beastcamp/ui/companion-preview'
import { MintPanel } from '@/beastcamp/ui/mint-panel'
import { ScheduleGrid } from '@/beastcamp/ui/schedule-grid'
import { StatMeter } from '@/beastcamp/ui/stat-meter'
import { Badge } from '@/core/ui/badge'
import { Button } from '@/core/ui/button'
import { SolanaUiWalletDropdown } from '@/solana/ui/solana-ui-wallet-dropdown'

export function BeastCampFeature() {
  const { account } = useWalletUi()
  const [archetypeId, setArchetypeId] = useState<ArchetypeId>('emberlynx')
  const [cadence, setCadence] = useState(4)
  const [schedule, setSchedule] = useState<TrainingFocus[]>(defaultSchedule)
  const [selectedFocus, setSelectedFocus] = useState<TrainingFocus>('agility')

  const plan = useMemo(
    () => ({ archetypeId, cadence, keeperAddress: account?.address, schedule }),
    [account?.address, archetypeId, cadence, schedule],
  )
  const archetype = getArchetype(archetypeId)
  const outcome = useMemo(() => simulateCamp(plan), [plan])
  const metadata = useMemo(() => buildMetadata(plan, liveBaseUrl), [plan])
  const metadataId = useMemo(() => getMetadataId(plan), [plan])
  const metadataUri = `${liveBaseUrl}/api/metadata/${metadataId}`
  const svg = useMemo(() => buildSvgForPlan(plan), [plan])

  function updateBlock(index: number, focus: TrainingFocus) {
    setSchedule((current) => current.map((item, itemIndex) => (itemIndex === index ? focus : item)))
  }

  function resetPlan() {
    setArchetypeId('emberlynx')
    setCadence(4)
    setSchedule(defaultSchedule)
    setSelectedFocus('agility')
  }

  return (
    <main className="min-h-full bg-[#05070d] text-slate-100">
      <section className="border-b border-white/10 bg-[linear-gradient(180deg,#0d1320_0%,#05070d_100%)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-normal text-lime-300 uppercase">
                <Flame className="size-4" />
                Nightshift 098
              </div>
              <h1 className="mt-2 text-3xl font-semibold text-white sm:text-5xl">BeastCamp</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                Train a companion through a tactical camp week, inspect its growth outcome, then mint the result as a
                wallet-signed MPL Core devnet asset.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SolanaUiWalletDropdown className="h-9 w-full sm:w-56" />
              <Button className="h-9" onClick={resetPlan} type="button" variant="outline">
                <RotateCcw />
                Reset
              </Button>
            </div>
          </header>
          <div className="grid gap-3 sm:grid-cols-3">
            <Signal label="Growth" value={outcome.growthScore} />
            <Signal label="Mood" value={outcome.mood} />
            <Signal label="Stress" value={outcome.stress} />
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:px-8">
        <div className="min-w-0 space-y-5">
          <section className="rounded-md border border-white/10 bg-slate-950/65 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Companion Archetype</h2>
                <p className="text-sm text-slate-400">Each companion changes schedule pressure and stat growth.</p>
              </div>
              <label className="w-full max-w-xs text-xs tracking-normal text-slate-400 uppercase">
                Camp Cadence
                <input
                  className="mt-2 w-full accent-lime-300"
                  max={6}
                  min={1}
                  onChange={(event) => setCadence(Number(event.target.value))}
                  type="range"
                  value={cadence}
                />
                <span className="mt-1 block text-slate-200">{cadence} intensity</span>
              </label>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {companionArchetypes.map((option) => (
                <button
                  className="rounded-md border bg-slate-900/70 p-3 text-left transition hover:-translate-y-0.5 hover:bg-slate-900"
                  key={option.id}
                  onClick={() => setArchetypeId(option.id)}
                  style={{ borderColor: option.id === archetypeId ? option.accent : 'rgb(255 255 255 / 0.1)' }}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-white">{option.name}</h3>
                    {option.id === archetypeId ? <BadgeCheck className="size-4 text-lime-300" /> : null}
                  </div>
                  <p className="mt-2 min-h-16 text-sm leading-5 text-slate-400">{option.description}</p>
                  <Badge className="mt-3 border-white/10 bg-white/10 text-slate-200" variant="outline">
                    {trainingFocuses[option.specialty].label}
                  </Badge>
                </button>
              ))}
            </div>
          </section>

          <ScheduleGrid
            schedule={schedule}
            selectedFocus={selectedFocus}
            setSelectedFocus={setSelectedFocus}
            updateBlock={updateBlock}
          />

          <section className="grid min-w-0 gap-4 overflow-hidden rounded-md border border-white/10 bg-slate-950/65 p-4 md:grid-cols-2">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-white">Growth Simulator</h2>
              <p className="mt-1 text-sm text-slate-400">{outcome.notes.join(' ')}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <StatMeter label="Base Agility" value={archetype.baseStats.agility} />
                <StatMeter label="Base Bond" value={archetype.baseStats.bond} />
                <StatMeter label="Base Guard" value={archetype.baseStats.guard} />
                <StatMeter label="Base Spirit" value={archetype.baseStats.spirit} />
              </div>
            </div>
            <div className="min-w-0 rounded-md border border-white/10 bg-slate-900/70 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="size-4 text-cyan-300" />
                Metadata Snapshot
              </div>
              <pre className="mt-3 max-h-64 max-w-full overflow-auto rounded-sm bg-black/40 p-3 text-[0.68rem] leading-5 text-slate-300">
                {JSON.stringify(metadata, null, 2)}
              </pre>
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-5 lg:self-start">
          <CompanionPreview archetype={archetype} outcome={outcome} svg={svg} />
          <MintPanel metadata={metadata} metadataUri={metadataUri} />
        </aside>
      </div>
    </main>
  )
}

function Signal({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/5 p-3">
      <div className="text-xs tracking-normal text-slate-400 uppercase">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-white">{value}</div>
    </div>
  )
}
