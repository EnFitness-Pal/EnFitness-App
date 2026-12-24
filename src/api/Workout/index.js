import { api } from "../client";
import { emptyIfNotFound } from "../errors";

// Resolves to { Data, TotalPages }. Data is empty when nothing matches.
export async function getWorkouts({ pageNumber = 1, difficulty = '', search = '' } = {}) {
    const { data } = await api.get(`/api/work-out?PageNumber=${pageNumber}&PageSize=20&difficulty=${encodeURIComponent(difficulty)}&exerciseName=${encodeURIComponent(search.trim())}`)
        .catch(emptyIfNotFound);
    return { Data: data?.Data ?? [], TotalPages: data?.TotalPages ?? 0 };
}
