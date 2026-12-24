import { createSlice } from '@reduxjs/toolkit'

export const premiumSlice = createSlice({
    name: 'premium',
    initialState: { premium: null },
    reducers: {
        getPremiumSuccess: (state, action) => { 
            state.premium = action.payload;
        },
        updatePremiumSuccess: (state, action) => { 
            state.premium = action.payload;
        },
    }
});

export const { getPremiumSuccess, updatePremiumSuccess } = premiumSlice.actions

export default premiumSlice.reducer
