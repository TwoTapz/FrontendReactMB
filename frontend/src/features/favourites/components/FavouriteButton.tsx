import { HeartIcon } from '../../../shared/components/icons'
import type { Place } from '../../places/types'
import { useFavourites } from '../hooks/useFavourites'

export function FavouriteButton({ place }: { place: Place }) {
  const { isFavourite, toggle } = useFavourites()
  const active = isFavourite(place.placeId)

  return (
    <button
      type="button"
      onClick={() => toggle(place)}
      aria-pressed={active}
      aria-label={active ? `Remove ${place.name} from favourites` : `Add ${place.name} to favourites`}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 ${
        active ? 'bg-rose-600 text-white hover:bg-rose-700' : 'bg-slate-900 text-white hover:bg-slate-700'
      }`}
    >
      <span key={String(active)} className="motion-safe:animate-pop inline-flex">
        <HeartIcon filled={active} width={16} height={16} />
      </span>
      {active ? 'Saved' : 'Save'}
    </button>
  )
}
