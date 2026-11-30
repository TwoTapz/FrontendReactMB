import type { ReactNode } from 'react'
import { Logo } from './Logo'

export function FullScreenMessage({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full place-items-center bg-slate-100 p-6">
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center shadow-xl ring-1 ring-black/5">
        <Logo />
        {children}
      </div>
    </div>
  )
}
