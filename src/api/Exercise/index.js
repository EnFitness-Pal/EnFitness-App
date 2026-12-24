import { api } from "../client";


export function getAllExercise(text) {
    return api.get(`/api/exercise-admin?PageNumber=1&PageSize=20&exerciseName=${encodeURIComponent(text)}`);
}