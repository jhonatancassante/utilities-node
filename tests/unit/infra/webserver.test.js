import webserver from "@/infra/webserver.js";

describe("infra/webserver.js", () => {
  describe("webserver", () => {
    test("Em ambiente de teste, aponta para o servidor local", () => {
      expect(webserver.origin).toBe("http://localhost:3000");
    });
  });
});
