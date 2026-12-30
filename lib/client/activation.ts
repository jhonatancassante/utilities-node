import requestAPI from "@/lib/client/api.ts";

async function activateAccount(tokenId: string) {
  return requestAPI(`/api/v1/activations/${encodeURIComponent(tokenId)}`, {
    method: "PATCH",
  });
}

export default activateAccount;
