import { api, SLOW_REQUEST } from "../client";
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
    }, SLOW_REQUEST);
}

// Gives the points for something that was tracked. Resolves to the new rank when
// this reached one, otherwise to null. Failing only costs the points: what was
// tracked is saved already, so do not report it as an error.
export async function addTrackingPoint(id) {
    try {
        const { data } = await api.post(`/api/tracking-points/${id}&true`);
        return data?.IsUpRank ? data : null;
    } catch (err) {
        console.log('Could not add the tracking points:', err.message);
        return null;
    }
}

export function deleteTrackingFood(id){
    return api.delete(`/api/tracking-calories/${id}`)
}
export function deleteTrackingEx(id){
    return api.delete(`/api/tracking-exercise/${id}`)
}
