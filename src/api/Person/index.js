import { api } from "../client";

export function getPerson(id) { 
    return api.get(`/api/account/${id}`);
}

// The API replaces the whole profile, so the fields that do not change are sent
// as they are.
export function updatePerson(id, person, changes) {
    const profile = { ...person, ...changes };
    return api.put(`/api/account/information/${id}`, {
        "FullName": profile.FullName,
        "Avatar": profile.Avatar,
        "Age": Number(profile.Age),
        "Sex": profile.Sex,
        "Description": profile.Description,
        "Height": Number(profile.Height),
        "Weight": Number(profile.Weight),
        "BodyFat": Number(profile.BodyFat),
        "ActivityLevel": Number(profile.ActivityLevel),
        "WeightGoal": Number(profile.WeightGoal),
        "MacroNutrients": Number(profile.MacroNutrients)
    });
}
