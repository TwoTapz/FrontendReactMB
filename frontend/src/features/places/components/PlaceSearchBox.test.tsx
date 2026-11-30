import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeStore } from '../../../app/store'
import * as service from '../services/googlePlaces'
import type { Suggestion } from '../types'
import { PlaceSearchBox } from './PlaceSearchBox'
import { SearchHistory } from './SearchHistory'

vi.mock('../services/googlePlaces')

const klcc: Suggestion = { placeId: 'a', mainText: 'KLCC', secondaryText: 'Kuala Lumpur', fullText: 'KLCC, Kuala Lumpur' }
const sunway: Suggestion = { placeId: 'b', mainText: 'Sunway Pyramid', secondaryText: 'Subang Jaya', fullText: 'Sunway Pyramid, Subang Jaya' }

function setup() {
  const store = makeStore()
  render(
    <Provider store={store}>
      <PlaceSearchBox />
      <SearchHistory />
    </Provider>,
  )
  return { store, user: userEvent.setup() }
}

const mockDetails = () =>
  vi.mocked(service.getPlaceDetails).mockImplementation(async (id) => ({
    placeId: id, name: id === 'a' ? 'KLCC' : 'Sunway Pyramid', address: id === 'a' ? 'Kuala Lumpur City Centre' : 'Subang Jaya', lat: 3.1, lng: 101.6,
  }))

const history = () => screen.getByRole('region', { name: /search history/i })

describe('PlaceSearchBox', () => {
  beforeEach(() => vi.resetAllMocks())

  it('shows suggestions while typing and records the picked place in history', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc])
    mockDetails()
    const { user } = setup()

    await user.type(screen.getByRole('combobox'), 'klcc')
    await user.click(await screen.findByRole('option', { name: /KLCC/ }))

    expect(await within(history()).findByText('Kuala Lumpur City Centre')).toBeInTheDocument()
  })

  it('closes the suggestion list after a pick and does not search again for the picked text', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc])
    mockDetails()
    const { user } = setup()

    await user.type(screen.getByRole('combobox'), 'klcc')
    await user.click(await screen.findByRole('option', { name: /KLCC/ }))
    await within(history()).findByText('Kuala Lumpur City Centre')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await new Promise((r) => setTimeout(r, 450))
    expect(service.getSuggestions).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('picks with the keyboard: ArrowDown to move, Enter to choose', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc, sunway])
    mockDetails()
    const { user } = setup()

    await user.type(screen.getByRole('combobox'), 'su')
    await screen.findAllByRole('option')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(screen.getByRole('option', { name: /Sunway/ })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Enter}')

    expect(await within(history()).findByText('Subang Jaya')).toBeInTheDocument()
  })

  it('Enter with nothing highlighted picks the first suggestion', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc, sunway])
    mockDetails()
    const { user } = setup()

    await user.type(screen.getByRole('combobox'), 'kl')
    await screen.findAllByRole('option')
    await user.keyboard('{Enter}')

    expect(await within(history()).findByText('Kuala Lumpur City Centre')).toBeInTheDocument()
  })

  it('Escape closes the list, then clears the box', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc])
    const { user } = setup()
    const box = screen.getByRole('combobox')

    await user.type(box, 'klcc')
    await screen.findByRole('listbox')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(box).toHaveValue('klcc')

    await user.keyboard('{Escape}')
    expect(box).toHaveValue('')
  })

  it('clears the box with the clear button', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([klcc])
    const { user } = setup()
    const box = screen.getByRole('combobox')

    await user.type(box, 'klcc')
    await user.click(await screen.findByRole('button', { name: /clear search/i }))
    expect(box).toHaveValue('')
  })

  it('tells the user when nothing matches', async () => {
    vi.mocked(service.getSuggestions).mockResolvedValue([])
    const { user } = setup()
    await user.type(screen.getByRole('combobox'), 'zzzzzz')
    expect(await screen.findByText('No places found.')).toBeInTheDocument()
  })

  it('shows an error when the API fails', async () => {
    vi.mocked(service.getSuggestions).mockRejectedValue(new Error('API key invalid'))
    const { user } = setup()
    await user.type(screen.getByRole('combobox'), 'klcc')
    expect(await screen.findByRole('alert')).toHaveTextContent('API key invalid')
  })
})
