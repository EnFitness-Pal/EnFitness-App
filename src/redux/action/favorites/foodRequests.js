import { addRecipesFav, deleteUserFav, getAllRecipesFav } from "../../../api/Favorites";
import { getRecipesByIDs } from "../../../api/Recipes";
import { addFoodSuccess, deleteFoodSuccess, getAllFoodSuccess, getFoodDetailsSuccess } from "../../features/favorites/foodSlice";

// These reject when a server cannot be reached, so that the caller can say so.

// Which recipes are favorites. Enough to show the heart on a recipe.
export const getFoodFavIds = async (dispatch, id) => {
    const favorites = await getAllRecipesFav(id);
    dispatch(getAllFoodSuccess(favorites));
    return favorites;
}

// The favorites with their title, picture and nutrition.
export const getAllFoodFav = async (dispatch, id) => { 
    const favorites = await getFoodFavIds(dispatch, id);
    if (favorites.length === 0) {
        return;
    }
    const { data } = await getRecipesByIDs(favorites.map(({ RecipeId }) => RecipeId).join(','));
    dispatch(getFoodDetailsSuccess(data));
}

export const addFoodFav = async (dispatch, id, recipeId) => {
    const { data } = await addRecipesFav(id, recipeId);
    if (data?.UserFavoritesId) {
        dispatch(addFoodSuccess({ RecipeId: recipeId, UserFavoritesId: data.UserFavoritesId }));
    } else {
        // Without its id the favorite could not be removed again.
        await getFoodFavIds(dispatch, id);
    }
}

export const deleteFoodFav = async (dispatch, favoriteId) => {
    await deleteUserFav(favoriteId);
    dispatch(deleteFoodSuccess(favoriteId));
}
