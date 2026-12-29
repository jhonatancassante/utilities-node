import email from "@/infra/email.ts";

const SECRET_LINK = "link" + "-secreto";

describe("infra/email.ts", () => {
  describe(".send()", () => {
    test("A falha no envio não expõe o conteúdo do e-mail (links e tokens)", async () => {
      const error = await email
        .send({ from: "a@example.com", text: SECRET_LINK }) // sem destinatário
        .catch((e) => e);

      expect(error.name).toBe("ServiceError");
      expect(JSON.stringify(error)).not.toContain(SECRET_LINK);
    });
  });
});
