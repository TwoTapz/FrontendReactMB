import { configureStore } from '@reduxjs/toolkit'
import favouritesReducer from '../features/favourites/favouritesSlice'
import placesReducer from '../features/places/placesSlice'

export const makeStore = () =>
  configureStore({ reducer: { places: placesReducer, favourites: favouritesReducer } })

export const store = makeStore()

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
