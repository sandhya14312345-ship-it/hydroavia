import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    data: null
}

const homeSlice = createSlice({
    name: "homeslice",
    initialState,
    reducers: {
        updateText(state, action) {
            return { ...state, data: action.payload }
        }
    }
})

export const { updateText } = homeSlice.actions;
export const welcomeText = (state) => state.homeSlice.data;

export default homeSlice.reducer;