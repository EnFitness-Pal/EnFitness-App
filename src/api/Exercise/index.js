import { api } from "../client";
import { emptyIfNotFound } from "../errors";

// Resolves to { Data, TotalPages }. Data is empty when nothing matches.
export async function getExercises({ pageNumber = 1, pageSize = 20, search = '' } = {}) {
    const { data } = await api.get(`/api/exercise-admin?PageNumber=${pageNumber}&PageSize=${pageSize}&queryFilter=${encodeURIComponent(search.trim())}`)
        .catch(emptyIfNotFound);
    return { Data: data?.Data ?? [], TotalPages: data?.TotalPages ?? 0 };
}
