import { publicApi } from "../client";

export function forgot(email) {
  return publicApi.post(`/api/account/forgot-password/${encodeURIComponent(email)}`);
}

export function verify(email, code) {
  return publicApi.post(`/api/account/verify-pin`, {
    "EmailAddress": email,
    "Code": code
  });
}

export function confirm(email, code, password, rePassword) { 
  return publicApi.post(`/api/account/reset-password`, {
    "EmailAddress": email,
    "Code": code,
    "Password": password,
    "ConfirmPassword": rePassword
  });
}
