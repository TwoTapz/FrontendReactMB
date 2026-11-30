import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../app/store'
import { FavouritesPanel } from '../features/favourites/components/FavouritesPanel'
import { favouritesApi } from '../features/favourites/favouritesApi'
import { loadFavourites } from '../features/favourites/favouritesThunks'
import { PlaceCard } from '../features/places/components/PlaceCard'
import { PlaceSearchBox } from '../features/places/components/PlaceSearchBox'
import { SearchHistory } from '../features/places/components/SearchHistory'
import { selectPlace } from '../features/places/placesThunks'
import * as service from '../features/places/services/googlePlaces'
import { SidePanel } from '../shared/components/SidePanel'

vi.mock('../features/places/services/googlePlaces')
vi.mock('../features/favourites/favouritesApi')

const place = { placeId: 'a', name: 'KLCC Park', address: 'City Centre, Kuala Lumpur', lat: 3.15, lng: 101.71 }

async function audit(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
}

describe('accessibility (axe-core)', () => {
  beforeEach(() => vi.resetAllMocks())

  it('can actually detect a problem (button with no accessible name)', async () => {
    const { container } = render(<button type="button" />)
    expect((await audit(container)).join()).toMatch(/button-name/)
  })

  it('has no violations in the main UI with data loaded', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([
      { placeId: 'a', mainText: 'KLCC Park', secondaryText: 'Kuala Lumpur', fullText: 'KLCC Park, Kuala Lumpur' },
      { placeId: 'b', mainText: 'KLCC Mall', secondaryText: 'Kuala Lumpur', fullText: 'KLCC Mall, Kuala Lumpur' },
    ])
    vi.mocked(service.getPlaceDetails).mockResolvedValue(place)
    vi.mocked(favouritesApi.list).mockResolvedValue([{ ...place, createdAt: '2026-11-29T01:00:00Z' }])

    const store = makeStore()
    await store.dispatch(loadFavourites())
    await store.dispatch(selectPlace('a'))

    const { container } = render(
      <Provider store={store}>
        <PlaceSearchBox />
        <PlaceCard />
        <SidePanel
          open
          onClose={() => {}}
          tabs={[
            { id: 'favourites', label: 'Favourites', count: 1, icon: null, content: <FavouritesPanel /> },
            { id: 'history', label: 'History', count: 1, icon: null, content: <SearchHistory /> },
          ]}
        />
      </Provider>,
    )

    await userEvent.setup().type(screen.getByRole('combobox'), 'klcc')
    await screen.findByRole('listbox')

    expect(await audit(container)).toEqual([])
  })
})
