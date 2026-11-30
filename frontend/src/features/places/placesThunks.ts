import { createAsyncThunk } from '@reduxjs/toolkit'
import { getPlaceDetails, getSuggestions } from './services/googlePlaces'
import type { Place, Suggestion } from './types'

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong')

export const fetchSuggestions = createAsyncThunk<Suggestion[], string, { rejectValue: string }>(
  'places/fetchSuggestions',
  async (input, { rejectWithValue }) => {
    try {
      return await getSuggestions(input)
    } catch (e) {
      return rejectWithValue(message(e))
    }
  },
)

export const selectPlace = createAsyncThunk<Place, string, { rejectValue: string }>(
  'places/selectPlace',
  async (placeId, { rejectWithValue }) => {
    try {
      return await getPlaceDetails(placeId)
    } catch (e) {
      return rejectWithValue(message(e))
    }
  },
)
