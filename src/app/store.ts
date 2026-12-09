import { configureStore } from "@reduxjs/toolkit";
import { booksApi } from "../services/booksApi";

export const store = configureStore({                    // redux store yaradıldı
  reducer: {
    [booksApi.reducerPath]: booksApi.reducer,       
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;



// Redux Toolkit