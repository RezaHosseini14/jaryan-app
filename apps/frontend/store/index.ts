import { configureStore } from '@reduxjs/toolkit';

import { sidebarReducer } from './slices/sidebar-slice';
import { themeReducer } from './slices/theme-slice';

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    sidebar: sidebarReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
