import { addExerciseFav, deleteUserFav, getAllExerciseFav } from "../../../api/Favorites";
import { addFavSuccess, deleteFavSuccess, getAllFavSuccess } from "../../features/favorites/favSlice"

// These reject when the API cannot be reached, so that the caller can say so.

export const getAllFav = async (dispatch, id) => { 
    dispatch(getAllFavSuccess(await getAllExerciseFav(id)));
}

export const addFav = async (dispatch, id, exercise) => {
    const { data } = await addExerciseFav(id, exercise.Id);
    if (data?.UserFavoritesId) {
        dispatch(addFavSuccess({ ...exercise, UserFavoritesId: data.UserFavoritesId }));
    } else {
        // Without its id the favorite could not be removed again.
        await getAllFav(dispatch, id);
    }
}

export const deleteFav = async (dispatch, favoriteId) => {
    await deleteUserFav(favoriteId);
    dispatch(deleteFavSuccess(favoriteId));
}
