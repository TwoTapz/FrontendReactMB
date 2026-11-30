import type { ReactNode } from 'react'

export function EmptyState({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">{icon}</div>
      <p className="font-medium text-slate-700">{title}</p>
      <p className="max-w-[16rem] text-sm text-slate-500">{hint}</p>
    </div>
  )
}
