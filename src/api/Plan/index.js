import { api } from "../client";

export async function createPlanGPT(id, WeightGoal, TypeWorkout, FitnessLevel, ActivityLevel, Day) { 
    return await api.post(`/api/gpt/generates-workout-plan`, {
        "PersonId": id,
        "WeightGoal": WeightGoal,
        "TypeWorkout": TypeWorkout,
        "FitnessLevel": FitnessLevel,
        "ActivityLevel": ActivityLevel,
        "Day": Day
    });
}