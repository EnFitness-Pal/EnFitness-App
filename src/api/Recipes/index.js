import axios from "axios";
import { RecipeURL } from "../../utility";
import { SPOONACULAR_API_KEY } from "../../config/secrets";
import { api } from "../client";
import { toLocalDateTime } from "../../utility/dates";

const recipeApi = axios.create({ baseURL: RecipeURL, timeout: 30000 });

export function getRandomRecipes(quantity) {
    return recipeApi.get(`/recipes/random?limitLicense=true&number=${quantity}&apiKey=${SPOONACULAR_API_KEY}`);
}

// One id, or several joined with commas. The response is always a list.
export function getRecipesByIDs(ids) {
    return recipeApi.get(`/recipes/informationBulk?ids=${ids}&includeNutrition=true&apiKey=${SPOONACULAR_API_KEY}`);
}

export function getRecipesBySearch(search) {
    return recipeApi.get(`/recipes/autocomplete?query=${encodeURIComponent(search)}&apiKey=${SPOONACULAR_API_KEY}`);
}

export function addTrackingRecipe(id, meal, name, calories, carbs, fat, protein) {
    return api.post(`/api/tracking-calories/${id}`,
        {
            "MealType": meal,
            "ProductName": name,
            "Calories": calories,
            "Carbs": carbs,
            "Fat": fat,
            "Protein": protein,
            "ServingSize": 1,
            "TrackingDate": toLocalDateTime(new Date())
        });
}

export function createMealPlan(date, targetCalories, diet, exclude){
    return recipeApi.get(`/mealplanner/generate?timeFrame=${date}&targetCalories=${targetCalories}&diet=${encodeURIComponent(diet)}&exclude=${encodeURIComponent(exclude)}&apiKey=${SPOONACULAR_API_KEY}`)
}