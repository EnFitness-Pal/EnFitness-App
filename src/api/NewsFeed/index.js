import { api } from "../client";

export function getAllNewsFeed(id, pageNumber, pageSize) { 
    return api.get(`/api/news-feed/user?PageNumber=${pageNumber}&PageSize=${pageSize}&personId=${id}`);
}

export function createNewsFeed(id, status, image, video){
    return api.post(`/api/news-feed`,{
        "Status": status,
        "Image": image,
        "Video": video,
        "PersonId": id
    });
}
export function reactionNewsFeed(id, personId, string){
    return api.put(`/api/news-feed/reaction`,{
        "StatusVote": string,
        "PersonId": personId,
        "NewsFeedId": id
    })
}

export function getDetailsNewsFeed(id, personId){
    return api.get(`/api/news-feed/${id}?personId=${personId}`);
}

export function deletePost(id){
    return api.delete(`/api/news-feed/${id}`)
}