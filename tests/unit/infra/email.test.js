import email from "@/infra/email.js";

describe("infra/email.js", () => {
  test("A falha no envio não expõe o conteúdo do e-mail (links e tokens)", async () => {
    const error = await email
      .send({ from: "a@example.com", text: "link-secreto" }) // sem destinatário
      .catch((e) => e);

    expect(error.name).toBe("ServiceError");
    expect(JSON.stringify(error)).not.toContain("link-secreto");
  });
});
