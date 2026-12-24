import { api } from "../client";


export function getTotalTracking(id, date) { 
    return api.get(`/api/total-tracking?personId=${id}&trackingDate=${date}`);
}

export function getStatisticCalories(id, date) {
    return api.get(`/api/total-tracking/statistic?personId=${id}&trackingDate=${date}`);
}