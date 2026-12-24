import { getPremiumAPI } from "../../../api/Premium";
import { claimPendingPayments } from "../../../services/payments";
import { getPremiumSuccess, updatePremiumSuccess } from "../../features/premium/premiumSlice";


export const getPremium = async (dispatch, id) => { 
    const { data } = await getPremiumAPI(id);
    dispatch(getPremiumSuccess(data));
}

// Activates every payment that PayPal took and the API has not confirmed yet.
export const claimPremium = async (dispatch, id) => { 
    const result = await claimPendingPayments(id);
    if (result.premium) {
        dispatch(updatePremiumSuccess(result.premium));
    }
    return result;
}
