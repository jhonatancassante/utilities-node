import requestAPI, { APIError, type CurrentUser } from "@/lib/client/api.ts";

async function getCurrentUser() {
  try {
    return await requestAPI<CurrentUser>("/api/v1/user");
  } catch (error) {
    if (
      error instanceof APIError &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      return null;
    }
    throw error;
  }
}

async function login(email: string, password: string) {
  return requestAPI<{ login_code_id: string; expires_at: string }>(
    "/api/v1/sessions",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
  );
}

async function confirmLogin(loginCodeId: string, code: string) {
  return requestAPI(`/api/v1/login-codes/${encodeURIComponent(loginCodeId)}`, {
    method: "POST",
    body: JSON.stringify({ code }),
  });
}

async function logout() {
  return requestAPI("/api/v1/sessions", { method: "DELETE" });
}

const session = { getCurrentUser, login, confirmLogin, logout };

export default session;
