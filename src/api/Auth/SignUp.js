import { publicApi } from "../client";

export function signUp(fullname, age, sex, height, weight, bodyfat, activelevel, weightgoal, macronutrients, email, password) {
    return publicApi.post(`/api/auth/register`,
                {
                    "FullName": fullname,
                    "Age": age,      
                    "Sex": sex,      
                    "Description": '',      
                    "Height": height,      
                    "Weight": weight,      
                    "BodyFat": bodyfat,      
                    "ActivityLevel": activelevel,      
                    "WeightGoal": weightgoal,    
                    "MacroNutrients": macronutrients,  
                    "EmailAddress": email,      
                    "Password": password
                });
}