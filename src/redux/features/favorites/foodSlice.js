import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    food: [], // the favorites: { RecipeId, UserFavoritesId }
    details: [], // the recipes themselves, from Spoonacular
}

const keepFavorites = (state) => {
    state.details = state.details.filter(({ id }) => state.food.some(({ RecipeId }) => RecipeId === id));
}

export const foodSlice = createSlice({
    name: 'food',
    initialState,
    reducers: {
        getAllFoodSuccess: (state, action) => { 
            state.food = action.payload;
            keepFavorites(state);
        },
        getFoodDetailsSuccess: (state, action) => {
            state.details = action.payload;
        },
        addFoodSuccess: (state, action) => { 
            state.food = state.food.filter(({ RecipeId }) => RecipeId !== action.payload.RecipeId).concat(action.payload);
        },
        deleteFoodSuccess: (state, action) => {
            state.food = state.food.filter((food) => food.UserFavoritesId !== action.payload);
            keepFavorites(state);
        },
    }
});

export const { getAllFoodSuccess, getFoodDetailsSuccess, addFoodSuccess, deleteFoodSuccess } = foodSlice.actions;
export default foodSlice.reducer;
