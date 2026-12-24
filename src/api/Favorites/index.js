import { api } from "../client";
import { emptyIfNotFound } from "../errors";

// These three resolve to a list, which is empty when there are no favorites.
export async function getAllWorkoutFav(id, difficulty) {
    const { data } = await api.get(`/api/user-favorites/${id}/workout-favorites?difficulty=${encodeURIComponent(difficulty)}`).catch(emptyIfNotFound);
    return data?.Workout ?? [];
}
export async function getAllRecipesFav(id) {
    const { data } = await api.get(`/api/user-favorites/${id}/recipes-favorites`).catch(emptyIfNotFound);
    return data?.Recipes ?? [];
}
export async function getAllExerciseFav(id) {
    const { data } = await api.get(`/api/user-favorites/${id}/exercise-favorites`).catch(emptyIfNotFound);
    return data?.Exercise ?? [];
}

export function addWorkoutFav(id, itemId) { 
    return api.post(`/api/user-favorites/${id}`, {"WorkOutId": itemId});
}
export function addRecipesFav(id, itemId) { 
    return api.post(`/api/user-favorites/${id}`, {"RecipeId": itemId});
}
export function addExerciseFav(id, itemId) { 
    return api.post(`/api/user-favorites/${id}`, {"ExerciseAdminId": itemId});
}

// Already removed, for example on another phone, counts as removed.
export function deleteUserFav(favoriteId) { 
    return api.delete(`/api/user-favorites/${favoriteId}`).catch(emptyIfNotFound);
}