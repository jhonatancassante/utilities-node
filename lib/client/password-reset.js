// lib/client/password-reset.js
import requestAPI from "@/lib/client/api.js";

export function requestPasswordReset(email) {
  return requestAPI("/api/v1/password-resets", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function checkPasswordResetToken(tokenId) {
  return requestAPI(`/api/v1/password-resets/${encodeURIComponent(tokenId)}`);
}

export function resetPassword(tokenId, password) {
  return requestAPI(`/api/v1/password-resets/${encodeURIComponent(tokenId)}`, {
    method: "PATCH",
    body: JSON.stringify({ password }),
  });
}
