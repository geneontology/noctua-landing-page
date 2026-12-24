import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

/** The models ticked in the results. Kept across pages and searches, to collect from several. */
export const modelSelectionSlice = createSlice({
  name: 'modelSelection',
  initialState: { ids: [] as string[] },
  reducers: {
    toggleModel: (state, { payload: id }: PayloadAction<string>) => {
      if (state.ids.includes(id)) state.ids = state.ids.filter(other => other !== id)
      else state.ids.push(id)
    },
    clearSelection: state => {
      state.ids = []
    },
  },
  selectors: {
    selectSelectedModelIds: state => state.ids,
  },
})

export const { toggleModel, clearSelection } = modelSelectionSlice.actions
export const { selectSelectedModelIds } = modelSelectionSlice.selectors
