import { deleteRealEstatePropertyImportDraft } from "@/lib/client/real-estate-property-import-draft.ts";
import { rememberUser } from "@/lib/client/remembered-user.ts";
import requestAPI, { APIError, type CurrentUser } from "@/lib/client/api.ts";

async function getCurrentUser() {
  try {
    const user = await requestAPI<CurrentUser>("/api/v1/user");
    rememberUser(user);
    return user;
  } catch (error) {
    if (
      error instanceof APIError &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      rememberUser(null);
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
  const expiredSession = await requestAPI("/api/v1/sessions", {
    method: "DELETE",
  });
  rememberUser(null);
  // A importação de imóveis guarda dados de pessoas neste navegador. Sem suporte a
  // ela, não há o que apagar, e a pessoa já saiu.
  await deleteRealEstatePropertyImportDraft().catch(() => {});
  return expiredSession;
}

const session = { getCurrentUser, login, confirmLogin, logout };

export default session;
