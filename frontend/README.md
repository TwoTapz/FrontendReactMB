# Place Finder

React + TypeScript app: search for a place with Google Places Autocomplete, see it on a Google Map, and keep a Redux history of every search.

**Stack:** Vite, React 19, Redux Toolkit (with Redux Thunk via `createAsyncThunk`), Tailwind CSS, Vitest + Testing Library.

## Setup

1. In Google Cloud, enable **Maps JavaScript API** and **Places API (New)**, create an API key, and restrict it to `http://localhost:5173/*`. Billing must be enabled on the project.
2. Copy `.env.example` to `.env` and set `VITE_GOOGLE_MAPS_API_KEY`.
3. Run:
   ```
   npm install
   npm run dev
   ```

Other scripts: `npm test`, `npm run build`, `npm run lint`.

## Structure

```
src/
  app/                  store, typed hooks
  features/places/
    components/         PlaceSearchBox, SearchHistory, MapView
    hooks/              useGoogleMaps, usePlaceAutocomplete, useDebouncedValue
    services/           googlePlaces.ts (all Google API calls live here)
    placesSlice.ts      state: suggestions, selected place, history
    placesThunks.ts     async work (Redux Thunk)
    selectors.ts
  shared/
    hoc/                withGoogleMapsLoaded (higher-order component)
    components/         Spinner, PlaceList (render props)
    config/             env
```

## How it works

- Typing (debounced 250 ms) dispatches `fetchSuggestions`; stale responses from earlier keystrokes are ignored.
- Picking a suggestion dispatches `selectPlace`, which fetches the place details, stores it as `selected`, and adds it to `history` (newest first, no duplicates).
- Clicking a history row re-shows that place on the map.
- All Google calls are in one service module, so tests mock a single file.

## Favourites (optional part)

The heart button on the map caption saves a place through the Spring Boot API in `../backend` (SQL Server). The API URL comes from `VITE_API_BASE_URL` (default `http://localhost:8081`).

- Add and remove are **optimistic**: the UI updates at once and rolls back with an error message if the API call fails.
- The favourites panel loads on start; clicking one shows it on the map.
- If the API is not running, the rest of the app still works.
- Code lives in `src/features/favourites/` (API client, slice, thunks, `useFavourites` hook, `FavouriteButton`, `FavouritesPanel`).
