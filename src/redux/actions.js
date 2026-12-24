import { createAction } from '@reduxjs/toolkit';

// Clears everything that belongs to the signed-in user.
export const signedOut = createAction('session/signedOut');
