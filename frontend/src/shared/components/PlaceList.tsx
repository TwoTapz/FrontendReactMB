import type { ReactNode } from 'react'

interface PlaceListProps<T> {
  items: T[]
  getKey: (item: T) => string
  render: (item: T) => ReactNode
  empty: ReactNode
}

export function PlaceList<T>({ items, getKey, render, empty }: PlaceListProps<T>) {
  if (items.length === 0) return <>{empty}</>
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => (
        <li key={getKey(item)}>{render(item)}</li>
      ))}
    </ul>
  )
}
