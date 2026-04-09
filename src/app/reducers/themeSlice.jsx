import { createSlice } from "@reduxjs/toolkit";


const initialState = { theme: "#d25d1e" }

const themeSlice = createSlice({
    name: "theme",
    initialState,
    reducers: {
        setTheme: (state, action) => {
            return { ...state, theme: action.payload }
        }
    }
})

export const themeColor = (state) => state.theme.theme;

export const { setTheme } = themeSlice.actions

export default themeSlice.reducer;