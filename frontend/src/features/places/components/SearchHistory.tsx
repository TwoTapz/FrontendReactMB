import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { EmptyState } from '../../../shared/components/EmptyState'
import { ClockIcon, PinIcon } from '../../../shared/components/icons'
import { PlaceList } from '../../../shared/components/PlaceList'
import { timeAgo } from '../../../shared/utils/timeAgo'
import { clearHistory, showFromHistory } from '../placesSlice'
import { selectHistory, selectSelectedPlace } from '../selectors'

export function SearchHistory({ onPick }: { onPick?: () => void }) {
  const dispatch = useAppDispatch()
  const history = useAppSelector(selectHistory)
  const selected = useAppSelector(selectSelectedPlace)

  return (
    <section aria-label="Search history">
      {history.length > 0 && (
        <div className="flex justify-end px-2 pb-1">
          <button
            type="button"
            onClick={() => dispatch(clearHistory())}
            className="rounded px-1 text-sm text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            Clear history
          </button>
        </div>
      )}
      <PlaceList
        items={history}
        getKey={(h) => h.placeId}
        empty={
          <EmptyState
            icon={<ClockIcon />}
            title="No searches yet"
            hint="Places you look up will show here so you can jump back to them."
          />
        }
        render={(h) => (
          <button
            type="button"
            onClick={() => {
              dispatch(showFromHistory(h.placeId))
              onPick?.()
            }}
            aria-current={selected?.placeId === h.placeId}
            className="flex w-full items-start gap-3 rounded-2xl px-2 py-2.5 text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 aria-[current=true]:bg-teal-50"
          >
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
              <PinIcon width={16} height={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-slate-900">{h.name}</span>
              <span className="block truncate text-sm text-slate-500">{h.address}</span>
            </span>
            <time dateTime={h.searchedAt} className="shrink-0 pt-0.5 text-xs text-slate-500">
              {timeAgo(h.searchedAt)}
            </time>
          </button>
        )}
      />
    </section>
  )
}
