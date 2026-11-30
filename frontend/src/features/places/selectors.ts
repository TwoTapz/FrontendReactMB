import type { RootState } from '../../app/store'

export const selectSuggestions = (s: RootState) => s.places.suggestions
export const selectSuggestionsStatus = (s: RootState) => s.places.suggestionsStatus
export const selectSelectedPlace = (s: RootState) => s.places.selected
export const selectSelectStatus = (s: RootState) => s.places.selectStatus
export const selectHistory = (s: RootState) => s.places.history
export const selectPlacesError = (s: RootState) => s.places.error
export const selectFitRequest = (s: RootState) => s.places.fitRequest
