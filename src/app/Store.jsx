import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import { apiConfiguration } from "../services/apiConfiguration"

import homeSlice from "./reducers/homeSlice"
import toeknSlice from "./reducers/tokenSlice"
import themeSlice from "./reducers/themeSlice"

const store = configureStore({
    reducer: {
        token: toeknSlice,
        theme: themeSlice,
        [apiConfiguration.reducerPath]: apiConfiguration.reducer,

    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        })
            .concat(apiConfiguration.middleware)
});

setupListeners(store.dispatch);

export default store