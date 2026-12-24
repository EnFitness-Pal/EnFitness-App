import { getPremiumAPI } from "../../../api/Premium";
import { claimPendingPayments } from "../../../services/payments";
import { getPremiumFailure, getPremiumStart, getPremiumSuccess, updatePremiumSuccess } from "../../features/premium/premiumSlice";


export const getPremium = async (dispatch, id) => { 
    dispatch(getPremiumStart());
    await getPremiumAPI(id)
        .then((res) => {
            dispatch(getPremiumSuccess(res.data));
        })
        .catch((err) => { 
            dispatch(getPremiumFailure());
        });
}

// Activates every payment that PayPal took and the API has not confirmed yet.
export const claimPremium = async (dispatch, id) => { 
    const result = await claimPendingPayments(id);
    if (result.premium) {
        dispatch(updatePremiumSuccess(result.premium));
    }
    return result;
}
