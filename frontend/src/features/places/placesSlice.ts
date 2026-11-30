import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { fetchSuggestions, selectPlace } from './placesThunks'
import type { Place, RequestStatus, SearchEntry, Suggestion } from './types'

export interface PlacesState {
  suggestions: Suggestion[]
  suggestionsStatus: RequestStatus
  suggestionsRequestId: string | null
  selected: Place | null
  selectStatus: RequestStatus
  history: SearchEntry[]
  error: string | null
  fitRequest: number
}

export const initialState: PlacesState = {
  suggestions: [],
  suggestionsStatus: 'idle',
  suggestionsRequestId: null,
  selected: null,
  selectStatus: 'idle',
  history: [],
  error: null,
  fitRequest: 0,
}

const placesSlice = createSlice({
  name: 'places',
  initialState,
  reducers: {
    clearSuggestions(state) {
      state.suggestions = []
      state.suggestionsStatus = 'idle'
      state.suggestionsRequestId = null
    },
    showFromHistory(state, action: PayloadAction<string>) {
      const entry = state.history.find((h) => h.placeId === action.payload)
      if (entry) state.selected = entry
    },
    showPlace(state, action: PayloadAction<Place>) {
      state.selected = action.payload
    },
    requestFitFavourites(state) {
      state.fitRequest += 1
    },
    clearHistory(state) {
      state.history = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuggestions.pending, (state, action) => {
        state.suggestionsStatus = 'loading'
        state.suggestionsRequestId = action.meta.requestId
        state.error = null
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        if (state.suggestionsRequestId !== action.meta.requestId) return
        state.suggestions = action.payload
        state.suggestionsStatus = 'succeeded'
      })
      .addCase(fetchSuggestions.rejected, (state, action) => {
        if (state.suggestionsRequestId !== action.meta.requestId) return
        state.suggestionsStatus = 'failed'
        state.error = action.payload ?? 'Could not load suggestions'
      })
      .addCase(selectPlace.pending, (state) => {
        state.selectStatus = 'loading'
        state.error = null
      })
      .addCase(selectPlace.fulfilled, (state, action) => {
        state.selectStatus = 'succeeded'
        state.selected = action.payload
        state.suggestions = []
        state.history = [
          { ...action.payload, searchedAt: new Date().toISOString() },
          ...state.history.filter((h) => h.placeId !== action.payload.placeId),
        ]
      })
      .addCase(selectPlace.rejected, (state, action) => {
        state.selectStatus = 'failed'
        state.error = action.payload ?? 'Could not load place details'
      })
  },
})

export const { clearSuggestions, showFromHistory, showPlace, requestFitFavourites, clearHistory } =
  placesSlice.actions
export default placesSlice.reducer
