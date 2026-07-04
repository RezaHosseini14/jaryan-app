import { createSlice } from '@reduxjs/toolkit';

interface ISidebarState {
  readonly isOpen: boolean;
}

const initialState: ISidebarState = {
  isOpen: false,
};

export const sidebarSlice = createSlice({
  name: 'sidebar',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isOpen = !state.isOpen;
    },
    closeSidebar: (state) => {
      state.isOpen = false;
    },
  },
});

export const { toggleSidebar, closeSidebar } = sidebarSlice.actions;
export const sidebarReducer = sidebarSlice.reducer;
