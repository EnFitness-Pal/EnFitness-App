import { api } from "../client";

export function getRandomWorkout(pageNumber, difficulty, search) {
    return api.get(`/api/work-out?PageNumber=${pageNumber}&PageSize=20&difficulty=${difficulty}`);
}

export function getWorkoutCategories(pageNumber, difficulty, search) { 
    return api.get(`/api/work-out?PageNumber=${pageNumber}&PageSize=20&difficulty=${difficulty}&exercisename=${encodeURIComponent(search)}`);
}