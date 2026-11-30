import { useState } from 'react'
import { useAppSelector } from './app/hooks'
import { FavouritesPanel } from './features/favourites/components/FavouritesPanel'
import { useFavourites, useLoadFavourites } from './features/favourites/hooks/useFavourites'
import { MapView } from './features/places/components/MapView'
import { PlaceCard } from './features/places/components/PlaceCard'
import { PlaceSearchBox } from './features/places/components/PlaceSearchBox'
import { SearchHistory } from './features/places/components/SearchHistory'
import { selectHistory } from './features/places/selectors'
import { ClockIcon, HeartIcon, PanelIcon } from './shared/components/icons'
import { Logo } from './shared/components/Logo'
import { SidePanel } from './shared/components/SidePanel'
import { withGoogleMapsLoaded } from './shared/hoc/withGoogleMapsLoaded'

const isDesktop = () => window.matchMedia?.('(min-width: 768px)').matches ?? true

const PlacesApp = withGoogleMapsLoaded(function PlacesApp() {
  useLoadFavourites()
  const { favourites } = useFavourites()
  const history = useAppSelector(selectHistory)
  const [panelOpen, setPanelOpen] = useState(isDesktop)
  const closeOnMobile = () => {
    if (!isDesktop()) setPanelOpen(false)
  }

  return (
    <div className="relative h-full overflow-hidden bg-slate-200">
      <MapView />

      <header className="absolute left-4 right-4 top-4 z-20 rounded-3xl bg-white/95 p-3 shadow-xl ring-1 ring-black/5 backdrop-blur md:right-auto md:w-[26rem]">
        <div className="mb-3 flex items-center justify-between px-1">
          <Logo />
          <button
            type="button"
            onClick={() => setPanelOpen((o) => !o)}
            aria-pressed={panelOpen}
            aria-label={panelOpen ? 'Hide saved places' : 'Show saved places'}
            className="relative grid h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 aria-pressed:bg-teal-50 aria-pressed:text-teal-700"
          >
            <PanelIcon />
            {favourites.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                {favourites.length}
              </span>
            )}
          </button>
        </div>
        <PlaceSearchBox />
      </header>

      <PlaceCard />

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        tabs={[
          {
            id: 'favourites',
            label: 'Favourites',
            count: favourites.length,
            icon: <HeartIcon width={16} height={16} />,
            content: <FavouritesPanel onPick={closeOnMobile} />,
          },
          {
            id: 'history',
            label: 'History',
            count: history.length,
            icon: <ClockIcon width={16} height={16} />,
            content: <SearchHistory onPick={closeOnMobile} />,
          },
        ]}
      />
    </div>
  )
})

export default function App() {
  return <PlacesApp />
}
