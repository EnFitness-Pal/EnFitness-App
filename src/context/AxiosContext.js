import React, {createContext, useContext, useEffect, useState} from 'react';
import {AuthContext} from './AuthContext';
import { api as axiosInstance } from '../api/client';

export const AxiosContext = createContext();
const { Provider } = AxiosContext;

export const AxiosProvider = ({ children }) => {
    const [person, setPerson] = useState([]);
    const [loading, setLoading] = useState(false);
    const authContext = useContext(AuthContext);

    // Drop the profile on sign-out so the next user never sees it.
    useEffect(() => {
        if (!authContext.userID) {
            setPerson([]);
        }
    }, [authContext.userID]);

    const getPersonStack = async (id) => {
        setLoading(true);
        await axiosInstance.get(`/api/account/${id}`)
            .then(async(res) => {
                setPerson(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.log('err:', err);
                setLoading(false);
            })
    }

    function updatePerson(id, FullName, Avatar, Age, Sex, Description, Height, Weight, BodyFat, ActivityLevel, WeightGoal, MacroNutrients) { 
            return axiosInstance.put(`/api/account/information/${id}`,
            {
                "FullName": FullName,
                "Avatar": Avatar,
                "Age": Age,
                "Sex": Sex,
                "Description": Description,
                "Height": Height,
                "Weight": Weight,
                "BodyFat": BodyFat,
                "ActivityLevel": ActivityLevel,
                "WeightGoal": WeightGoal,
                "MacroNutrients": MacroNutrients
            });
        }

    function putPaypal(id, PaypalToken, ExpirationDate, Money) {
        return axiosInstance.put(`/api/account/paypal/${id}`,
        {
            "PaypalToken": PaypalToken,
            "ExpirationDate": ExpirationDate,
            "Money": Money
        });
    }
    
    function getAllExercise(text) {
        return axiosInstance.get(`/api/exercise-admin?PageNumber=1&PageSize=20&exerciseName=${encodeURIComponent(text)}`);
    }

    function getExerciseAdmin() {
        return axiosInstance.get(`/api/exercise-admin?PageNumber=1&PageSize=5`);
    }

    function createPlan(id, data) {
        return axiosInstance.post(`/api/workout-plan/${id}`, data);
    }

    function getPlan(id) {
        return axiosInstance.get(`/api/workout-plan/${id}`);
    }

    function checkPlan(id) {
        return axiosInstance.get(`/api/workout-plan/check/${id}`);
    }
    function deletePlan(id) {
        return axiosInstance.delete(`/api/workout-plan/${id}`);
    }

    function getCount(id) {
        return axiosInstance.get(`/api/history/${id}`);
    }
    function updateStatusPlan(id, str){
        return axiosInstance.put(`/api/workout-plan/${id}?triggerStr=${str}`);
    }

    function checkPlanMeal(id) {
        return axiosInstance.get(`/api/meal-plan/check/${id}`);
    }

    function getPlanMeal(id) {
        return axiosInstance.get(`/api/meal-plan/${id}`);
    }

    function createPlanMeal(id, data) {
        return axiosInstance.post(`/api/meal-plan/${id}`, data);
    }

    function updateStatusMealPlan(id, str){
        return axiosInstance.put(`/api/meal-plan/${id}?triggerStr=${str}`);
    }

    function deleteMealPlan(id) {
        return axiosInstance.delete(`/api/meal-plan/${id}`);
    }


    useEffect(() => { 
        authContext.isLoggedIn().then((personId) => {
            if (personId) {
                getPersonStack(personId);
            }
        });
    },[])

    return (
        <Provider
            value={{
                axiosInstance,
                person,
                getPersonStack,
                updatePerson,
                putPaypal,
                loading,
                getAllExercise,
                getExerciseAdmin,
                createPlan,
                getPlan,
                deletePlan,
                checkPlan,
                getCount,
                updateStatusPlan,
                checkPlanMeal,
                getPlanMeal,
                createPlanMeal,
                updateStatusMealPlan,
                deleteMealPlan
            }}>
            {children}
        </Provider>
    );
  
};

