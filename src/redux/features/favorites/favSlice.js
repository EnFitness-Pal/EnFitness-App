import { createSlice } from '@reduxjs/toolkit'

export const favSlice = createSlice({
    name: 'favorite',
    initialState: { favorite: [] },
    reducers: {
        getAllFavSuccess: (state, action) => {
            state.favorite = action.payload;
        },
        addFavSuccess: (state, action) => {
            state.favorite = state.favorite.filter(({ Id }) => Id !== action.payload.Id).concat(action.payload);
        },
        deleteFavSuccess: (state, action) => {
            state.favorite = state.favorite.filter((fav) => fav.UserFavoritesId !== action.payload);
        },
    }
});

export const { getAllFavSuccess, addFavSuccess, deleteFavSuccess } = favSlice.actions;
export default favSlice.reducer;
