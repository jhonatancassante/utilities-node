import requestAPI from "@/lib/client/api.ts";

export function requestPasswordReset(email: string) {
  return requestAPI("/api/v1/password-resets", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function checkPasswordResetToken(tokenId: string) {
  return requestAPI(`/api/v1/password-resets/${encodeURIComponent(tokenId)}`);
}

export function resetPassword(tokenId: string, password: string) {
  return requestAPI(`/api/v1/password-resets/${encodeURIComponent(tokenId)}`, {
    method: "PATCH",
    body: JSON.stringify({ password }),
  });
}
