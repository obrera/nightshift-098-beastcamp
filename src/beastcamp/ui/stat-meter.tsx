import { cn } from '@/core/util/utils'

export function StatMeter({ className, label, value }: { className?: string; label: string; value: number }) {
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between text-[0.68rem] tracking-normal text-slate-300 uppercase">
        <span>{label}</span>
        <span className="font-semibold text-slate-50">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-sm bg-slate-900 ring-1 ring-white/10">
        <div
          className="h-full rounded-sm bg-gradient-to-r from-lime-300 via-cyan-300 to-fuchsia-300"
          style={{ width: `${Math.max(4, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  )
}
