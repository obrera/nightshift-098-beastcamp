import { campBlocks, campDays, type TrainingFocus, trainingFocuses } from '@/beastcamp/data/archetypes'
import { Button } from '@/core/ui/button'
import { cn } from '@/core/util/utils'

export function ScheduleGrid({
  schedule,
  selectedFocus,
  setSelectedFocus,
  updateBlock,
}: {
  schedule: TrainingFocus[]
  selectedFocus: TrainingFocus
  setSelectedFocus: (focus: TrainingFocus) => void
  updateBlock: (index: number, focus: TrainingFocus) => void
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-md border border-white/10 bg-slate-950/65 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Camp Schedule</h2>
          <p className="text-sm text-slate-400">Pick a drill, then assign dawn, midday, and dusk blocks.</p>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {(Object.keys(trainingFocuses) as TrainingFocus[]).map((focus) => (
            <Button
              className={cn(
                'h-8 px-2 text-[0.68rem]',
                selectedFocus === focus ? 'border-white/30 bg-white/15 text-white' : 'text-slate-300',
              )}
              key={focus}
              onClick={() => setSelectedFocus(focus)}
              style={{ borderColor: selectedFocus === focus ? trainingFocuses[focus].color : undefined }}
              type="button"
              variant="outline"
            >
              {trainingFocuses[focus].short}
            </Button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid min-w-0 grid-cols-[3.6rem_repeat(7,minmax(0,1fr))] gap-1 text-xs">
        <div />
        {campDays.map((day) => (
          <div className="truncate text-center text-slate-400" key={day}>
            {day}
          </div>
        ))}
        {campBlocks.map((block, blockIndex) => (
          <Row
            block={block}
            blockIndex={blockIndex}
            key={block}
            schedule={schedule}
            selectedFocus={selectedFocus}
            updateBlock={updateBlock}
          />
        ))}
      </div>
    </section>
  )
}

function Row({
  block,
  blockIndex,
  schedule,
  selectedFocus,
  updateBlock,
}: {
  block: string
  blockIndex: number
  schedule: TrainingFocus[]
  selectedFocus: TrainingFocus
  updateBlock: (index: number, focus: TrainingFocus) => void
}) {
  return (
    <>
      <div className="flex h-12 items-center text-slate-400">{block}</div>
      {campDays.map((day, dayIndex) => {
        const index = dayIndex * campBlocks.length + blockIndex
        const focus = schedule[index]
        return (
          <button
            aria-label={`${day} ${block} ${trainingFocuses[focus].label}`}
            className="h-12 min-w-0 rounded-sm border border-white/10 bg-slate-900/90 p-1 text-left transition hover:border-white/30 hover:bg-slate-800"
            key={`${day}-${block}`}
            onClick={() => updateBlock(index, selectedFocus)}
            type="button"
          >
            <span className="block h-2 rounded-sm" style={{ backgroundColor: trainingFocuses[focus].color }} />
            <span className="mt-1 block truncate text-[0.65rem] font-medium text-slate-100">
              {trainingFocuses[focus].short}
            </span>
          </button>
        )
      })}
    </>
  )
}
