import { useEffect, useState } from 'react'
import { useAppSelector } from '../../../app/hooks'
import { CheckIcon, CopyIcon, NavigateIcon } from '../../../shared/components/icons'
import { FavouriteButton } from '../../favourites/components/FavouriteButton'
import { DEFAULT_PLACE } from '../constants'
import { selectSelectedPlace } from '../selectors'

export function PlaceCard() {
  const selected = useAppSelector(selectSelectedPlace)
  const place = selected ?? DEFAULT_PLACE
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${place.name}, ${place.address}`)
      setCopied(true)
    } catch {
    }
  }

  const destination = `${place.lat},${place.lng}`
  const directions =
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}` +
    (selected ? `&destination_place_id=${encodeURIComponent(selected.placeId)}` : '')

  const action =
    'inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600'

  return (
    <section
      aria-label="Current place"
      className="absolute bottom-8 left-4 right-4 z-10 rounded-3xl bg-white/95 p-4 shadow-xl ring-1 ring-black/5 backdrop-blur md:right-auto md:w-[24rem]"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
        {selected ? 'Selected place' : 'Starting point'}
      </p>
      <h2 className="mt-1 font-display text-lg font-bold leading-snug text-slate-900">{place.name}</h2>
      <p className="mt-0.5 text-sm text-slate-500">{place.address}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {selected && <FavouriteButton place={selected} />}
        <a href={directions} target="_blank" rel="noreferrer" className={action}>
          <NavigateIcon width={16} height={16} /> Directions
        </a>
        <button type="button" onClick={copy} className={action}>
          {copied ? <CheckIcon width={16} height={16} className="text-teal-700" /> : <CopyIcon width={16} height={16} />}
          <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
        </button>
      </div>
    </section>
  )
}
