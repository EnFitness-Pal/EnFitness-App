import { api, SLOW_REQUEST } from "../client";

// The API answers 400 to somebody who has no plan.
const nullIfNoPlan = (err) => {
    if ([400, 404].includes(err?.response?.status)) {
        return { data: null };
    }
    throw err;
};

export function createPlanGPT(id, WeightGoal, TypeWorkout, FitnessLevel, ActivityLevel, Day) {
    return api.post(`/api/gpt/generates-workout-plan`, {
        "PersonId": id,
        "WeightGoal": WeightGoal,
        "TypeWorkout": TypeWorkout,
        "FitnessLevel": FitnessLevel,
        "ActivityLevel": ActivityLevel,
        "Day": Day
    }, SLOW_REQUEST);
}

export function createPlan(id, data) {
    return api.post(`/api/workout-plan/${id}`, data, SLOW_REQUEST);
}

// Resolves to null without a plan.
export async function getPlan(id) {
    const { data } = await api.get(`/api/workout-plan/${id}`).catch(nullIfNoPlan);
    return data;
}

export function checkPlan(id) {
    return api.get(`/api/workout-plan/check/${id}`);
}

export function deletePlan(id) {
    return api.delete(`/api/workout-plan/${id}`);
}

export function updateStatusPlan(id, str){
    return api.put(`/api/workout-plan/${id}?triggerStr=${str}`);
}

export function createPlanMeal(id, data) {
    return api.post(`/api/meal-plan/${id}`, data, SLOW_REQUEST);
}

// Resolves to null without a plan.
export async function getPlanMeal(id) {
    const { data } = await api.get(`/api/meal-plan/${id}`).catch(nullIfNoPlan);
    return data;
}

export function checkPlanMeal(id) {
    return api.get(`/api/meal-plan/check/${id}`);
}

export function deleteMealPlan(id) {
    return api.delete(`/api/meal-plan/${id}`);
}

export function updateStatusMealPlan(id, str){
    return api.put(`/api/meal-plan/${id}?triggerStr=${str}`);
}

// How many plans the user may still generate.
export function getCount(id) {
    return api.get(`/api/history/${id}`);
}
