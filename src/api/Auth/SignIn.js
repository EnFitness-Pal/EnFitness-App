import { api, publicApi } from "../client";

export function signIn(username, password) {
  return publicApi.post(`/api/auth/login`, { 'EmailAddress':username, 'Password':password });
}

export function getAllUsers() {
  
  return api.get(`/api/account`);
}

export function TriggerCount(id) {
  return api.put(`/api/history/reset-count/${id}`);
}

export function TriggerCountMeal(id) {
  return api.put(`/api/history/trigger-meal-count/${id}`);
}