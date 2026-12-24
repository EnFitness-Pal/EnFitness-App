import { api } from "../client";
import { toLocalDateTime } from "../../utility/dates";

export function getDailyTrackingFood(id, date) {
    return api.get(`/api/tracking-calories?personId=${id}&trackingDate=${date}`);
}

export function getDailyTrackingExercise(id, date) { 
    return api.get(`/api/tracking-exercise?personId=${id}&trackingDate=${date}`);
}

export function trackingExercise(personId, name, calo, min) {
    return api.post(`/api/tracking-exercise/${personId}`, {
        "ExerciseName": name,
        "Calories": calo,
        "Minutes": min,
        "TrackingDate": toLocalDateTime(new Date())
    });
}

export function getExerciseAdmin() {
    return api.get(`/api/exercise-admin?PageNumber=1&PageSize=5`);
}

export function getMets(ExerciseName,minutes,ActivityLevel,Height, Weight,BodyFat, Age, Gender) {
    return api.post(`/api/gpt/generate-mets`, {
        "ExerciseName": ExerciseName,
        "minutes": minutes,
        "ActivityLevel": ActivityLevel,
        "Height": Height,
        "Weight": Weight,
        "BodyFat": BodyFat,
        "Age": Age,
        'Gender': Gender
    });
}

export function TriggerTrackingPoint(id, status){
    return api.post(`/api/tracking-points/${id}&${status}`)
}

export function deleteTrackingFood(id){
    return api.delete(`/api/tracking-calories/${id}`)
}
export function deleteTrackingEx(id){
    return api.delete(`/api/tracking-exercise/${id}`)
}