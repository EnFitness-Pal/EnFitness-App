import { api } from "../client";

export function getRankingPerson(id) {
    return api.get(`/api/ranking/detail-person/${id}`);
}

export function getAllRank(id){
    return api.get(`/api/ranking`)
}