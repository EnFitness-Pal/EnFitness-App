import { api } from "../client";
import { emptyIfNotFound } from "../errors";

// Resolves to { Data, TotalPages }. Data is empty when there are no posts.
export async function getAllNewsFeed(id, pageNumber, pageSize) {
    const { data } = await api.get(`/api/news-feed/user?PageNumber=${pageNumber}&PageSize=${pageSize}&personId=${id}`)
        .catch(emptyIfNotFound);
    return { Data: data?.Data ?? [], TotalPages: data?.TotalPages ?? 0 };
}

export function createNewsFeed(id, status, image, video){
    return api.post(`/api/news-feed`,{
        "Status": status,
        "Image": image,
        "Video": video,
        "PersonId": id
    });
}

// Replaces all three fields, so pass the current image and video as well.
export function updateNewsFeed(id, status, image, video){
    return api.put(`/api/news-feed/${id}`,{
        "Status": status,
        "Image": image,
        "Video": video
    });
}

export function reactionNewsFeed(id, personId, string){
    return api.put(`/api/news-feed/reaction`,{
        "StatusVote": string,
        "PersonId": personId,
        "NewsFeedId": id
    })
}

export function deletePost(id){
    return api.delete(`/api/news-feed/${id}`)
}