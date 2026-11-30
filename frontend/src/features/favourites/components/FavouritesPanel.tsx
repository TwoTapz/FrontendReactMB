import { useAppDispatch } from '../../../app/hooks'
import { EmptyState } from '../../../shared/components/EmptyState'
import { FitIcon, HeartIcon, XIcon } from '../../../shared/components/icons'
import { PlaceList } from '../../../shared/components/PlaceList'
import { timeAgo } from '../../../shared/utils/timeAgo'
import { requestFitFavourites, showPlace } from '../../places/placesSlice'
import { dismissError } from '../favouritesSlice'
import { removeFavourite } from '../favouritesThunks'
import { useFavourites } from '../hooks/useFavourites'

export function FavouritesPanel({ onPick }: { onPick?: () => void }) {
  const dispatch = useAppDispatch()
  const { favourites, status, error } = useFavourites()

  return (
    <section aria-label="Favourites">
      {error && (
        <div role="alert" className="mx-2 mb-2 flex items-start justify-between gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <span>{error}</span>
          <button type="button" onClick={() => dispatch(dismissError())} className="shrink-0 underline">
            Dismiss
          </button>
        </div>
      )}
      {favourites.length > 1 && (
        <div className="flex justify-end px-2 pb-1">
          <button
            type="button"
            onClick={() => {
              dispatch(requestFitFavourites())
              onPick?.()
            }}
            className="inline-flex items-center gap-1 rounded px-1 text-sm text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <FitIcon width={16} height={16} /> Show all on map
          </button>
        </div>
      )}
      {status === 'loading' && favourites.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-slate-500">Loading favourites…</p>
      ) : (
        <PlaceList
          items={favourites}
          getKey={(f) => f.placeId}
          empty={
            <EmptyState
              icon={<HeartIcon />}
              title="No favourites yet"
              hint="Search for a place and tap Save to keep it here."
            />
          }
          render={(f) => (
            <div className="flex items-center gap-1 rounded-2xl px-2 py-2.5 hover:bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  dispatch(showPlace(f))
                  onPick?.()
                }}
                className="flex min-w-0 flex-1 items-start gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-500">
                  <HeartIcon filled width={16} height={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-slate-900">{f.name}</span>
                  <span className="block truncate text-sm text-slate-500">{f.address}</span>
                  <span className="block text-xs text-slate-500">Saved {timeAgo(f.createdAt)}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => dispatch(removeFavourite(f))}
                aria-label={`Remove ${f.name} from favourites`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <XIcon width={16} height={16} />
              </button>
            </div>
          )}
        />
      )}
    </section>
  )
}
