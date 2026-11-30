import { useId } from 'react'
import { useAppSelector } from '../../../app/hooks'
import { HighlightMatch } from '../../../shared/components/HighlightMatch'
import { PinIcon, SearchIcon, XIcon } from '../../../shared/components/icons'
import { usePlaceAutocomplete } from '../hooks/usePlaceAutocomplete'
import { selectPlacesError, selectSelectStatus } from '../selectors'

export function PlaceSearchBox() {
  const listId = useId()
  const { query, setQuery, suggestions, status, activeIndex, pick, clear, onKeyDown, minChars } =
    usePlaceAutocomplete()
  const error = useAppSelector(selectPlacesError)
  const selectStatus = useAppSelector(selectSelectStatus)
  const open = suggestions.length > 0
  const noResults = status === 'succeeded' && !open && query.trim().length >= minChars
  const busy = status === 'loading' || selectStatus === 'loading'

  return (
    <div>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          id="place-search"
          type="text"
          role="combobox"
          aria-label="Search for a place"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search a place or address"
          className="w-full rounded-2xl border-0 bg-slate-100 py-3 pl-10 pr-10 text-[15px] text-slate-900 placeholder:text-slate-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
          {busy ? (
            <span role="status" aria-label="Searching" className="mr-1 h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-600" />
          ) : (
            query && (
              <button
                type="button"
                onClick={clear}
                aria-label="Clear search"
                className="grid h-7 w-7 place-items-center rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <XIcon width={16} height={16} />
              </button>
            )
          )}
        </div>
      </div>

      {open && (
        <ul id={listId} role="listbox" aria-label="Suggestions" className="mt-2 max-h-72 overflow-auto rounded-2xl border border-slate-100 bg-white py-1">
          {suggestions.map((s, i) => (
            <li
              key={s.placeId}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${i === activeIndex ? 'bg-teal-50' : 'hover:bg-slate-50'}`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500">
                <PinIcon width={16} height={16} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm text-slate-700">
                  <HighlightMatch text={s.mainText} query={query} />
                </span>
                {s.secondaryText && <span className="block truncate text-xs text-slate-500">{s.secondaryText}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div aria-live="polite" className={noResults || error ? 'mt-2 px-1 text-sm' : ''}>
        {noResults && <span className="text-slate-500">No places found.</span>}
        {error && (
          <span role="alert" className="text-red-700">
            {error}
          </span>
        )}
      </div>
    </div>
  )
}
