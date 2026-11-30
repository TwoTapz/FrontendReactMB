import { createAsyncThunk } from '@reduxjs/toolkit'
import type { Place } from '../places/types'
import { favouritesApi } from './favouritesApi'
import type { Favourite } from './types'

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong')

export const loadFavourites = createAsyncThunk<Favourite[], void, { rejectValue: string }>(
  'favourites/load',
  async (_, { rejectWithValue }) => {
    try {
      return await favouritesApi.list()
    } catch (e) {
      return rejectWithValue(message(e))
    }
  },
)

export const addFavourite = createAsyncThunk<Favourite, Place, { rejectValue: string }>(
  'favourites/add',
  async (place, { rejectWithValue }) => {
    try {
      return await favouritesApi.add(place)
    } catch (e) {
      return rejectWithValue(message(e))
    }
  },
)

export const removeFavourite = createAsyncThunk<void, Favourite, { rejectValue: string }>(
  'favourites/remove',
  async (favourite, { rejectWithValue }) => {
    try {
      await favouritesApi.remove(favourite.placeId)
    } catch (e) {
      return rejectWithValue(message(e))
    }
  },
)
