import axios from "axios";
import { RecipeURL } from "../../utility";
import { SPOONACULAR_API_KEY } from "../../config/secrets";
import { api } from "../client";
import { toLocalDateTime } from "../../utility/dates";


export function getRandomRecipes(quantity) {
    return axios.get(`${RecipeURL}/recipes/random?limitLicense=true&number=${quantity}&apiKey=${SPOONACULAR_API_KEY}`);
}

export function getRecipeById(id) {
    return axios.get(`${RecipeURL}/recipes/informationBulk?ids=${id}&includeNutrition=true&apiKey=${SPOONACULAR_API_KEY}`);
}

export function getRecipesBySearch(search) {
    return axios.get(`${RecipeURL}/recipes/autocomplete?query=${encodeURIComponent(search)}&apiKey=${SPOONACULAR_API_KEY}`);
}

export function getRecipesByIDs(ids) {
    return axios.get(`${RecipeURL}/recipes/informationBulk?ids=${ids}&includeNutrition=true&apiKey=${SPOONACULAR_API_KEY}`);
}

export function addTrackingRecipe(id, meal, name, calories, carbs, fat, protein) {
    return api.post(`/api/tracking-calories/${id}`,
        {
            "Meal": meal,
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
    return axios.get(`${RecipeURL}/mealplanner/generate?timeFrame=${date}&targetCalories=${targetCalories}&diet=${diet}&exclude=${exclude}&apiKey=${SPOONACULAR_API_KEY}`)
}