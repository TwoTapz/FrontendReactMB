import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { XIcon } from './icons'

export interface PanelTab {
  id: string
  label: string
  count: number
  icon: ReactNode
  content: ReactNode
}

interface SidePanelProps {
  open: boolean
  onClose: () => void
  tabs: PanelTab[]
}

export function SidePanel({ open, onClose, tabs }: SidePanelProps) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const uid = useId()
  if (!open) return null

  const active = tabs.find((t) => t.id === activeId) ?? tabs[0]

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = tabs.findIndex((t) => t.id === active.id)
    const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
    setActiveId(next.id)
    document.getElementById(`${uid}-tab-${next.id}`)?.focus()
  }

  return (
    <aside
      aria-label="Saved places"
      className="animate-sheet-in motion-reduce:animate-none fixed inset-x-0 bottom-0 z-30 flex h-[62dvh] flex-col rounded-t-3xl bg-white/95 shadow-2xl ring-1 ring-black/5 backdrop-blur md:inset-x-auto md:right-4 md:top-4 md:bottom-4 md:h-auto md:w-[24rem] md:rounded-3xl"
    >
      <div className="flex items-center gap-2 px-3 pt-3">
        <div role="tablist" aria-label="Saved places" onKeyDown={onKeyDown} className="flex flex-1 gap-1 rounded-2xl bg-slate-100 p-1">
          {tabs.map((t) => {
            const selected = t.id === active.id
            return (
              <button
                key={t.id}
                id={`${uid}-tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(t.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  selected ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.icon}
                {t.label}
                <span className="rounded-full bg-slate-200/70 px-1.5 text-xs tabular-nums text-slate-600">{t.count}</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="grid h-9 w-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <XIcon />
        </button>
      </div>
      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active.id}`} className="min-h-0 flex-1 overflow-y-auto p-2">
        {active.content}
      </div>
    </aside>
  )
}
