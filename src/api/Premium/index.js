import { api } from "../client";

export function getPremiumAPI(id) { 
    return api.get(`/api/transaction/${id}`);
}

export function updatePremiumAPI(id, PaypalToken, ExpirationDate, Money) { 
    return api.put(`/api/transaction/${id}`,
    {
        "PaypalToken": PaypalToken,
        "ExpirationDate": ExpirationDate,
        "Money": Money
    });
}
