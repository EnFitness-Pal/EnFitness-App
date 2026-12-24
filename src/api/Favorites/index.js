import { api } from "../client";

export function getAllWorkoutFav(id, difficulty) {
    return api.get(`/api/user-favorites/${id}/workout-favorites?difficulty=${difficulty}`);
}
export function getAllRecipesFav(id) {
    return api.get(`/api/user-favorites/${id}/recipes-favorites`);
}
export function getAllExerciseFav(id) {
    return api.get(`/api/user-favorites/${id}/exercise-favorites`);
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

export function deleteUserFav(favoriteId) { 
    return api.delete(`/api/user-favorites/${favoriteId}`);
}