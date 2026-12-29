import orchestrator from "@/tests/orchestrator.ts";
import user from "@/models/user.ts";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/admin/users/[username]/photo", () => {
  describe("Usuário anônimo", () => {
    test("Removendo a foto de outro usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/photo`,
        { method: "DELETE" },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário padrão", () => {
    test("Removendo a foto de outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/photo`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:others".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Removendo a foto de outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();
      // Sem publicId não há imagem para apagar no Cloudinary.
      await user.setProfilePhoto(
        targetUser.id,
        { url: "https://example.com/foto.png", publicId: null },
        { actorUserId: targetUser.id },
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/photo`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        id: targetUser.id,
        username: targetUser.username,
        name: targetUser.name,
        email: targetUser.email,
        features: ["read:activation_token"],
        standalone_features: ["read:activation_token"],
        role: null,
        privileged_features: [],
        banned_at: null,
        timeout_until: null,
        created_at: targetUser.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(
        responseBody.updated_at > targetUser.updated_at.toISOString(),
      ).toBe(true);
      expect(
        (await user.findOneById(targetUser.id)).profile_photo_url,
      ).toBeNull();
    });

    test("Com nome de usuário inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/UsuarioInexistente/photo`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O nome de usuário informado não foi encontrado no sistema.",
        action:
          "Verifique se digitou o nome de usuário corretamente e tente novamente.",
        status_code: 404,
      });
    });

    test("Removendo a foto de uma conta do mesmo nível, com essa edição liberada", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10, can_edit_same_level: true },
      );
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
        { level: 10 },
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}/photo`,
        {
          method: "DELETE",
          headers: { Cookie: `session_id=${session.token}` },
        },
      );
      expect(response.status).toBe(200);
    });

    test.each([
      ["igual", { level: 10 }],
      ["superior", { level: 9, can_edit_same_level: true }],
    ])(
      "Removendo a foto de uma conta de nível %s",
      async (_situation, actorRole) => {
        const { session } = await orchestrator.createUserWithFeatures(
          ["update:user:others"],
          actorRole,
        );
        const { user: targetUser } = await orchestrator.createUserWithFeatures(
          [],
          { level: 10 },
        );
        await user.setProfilePhoto(
          targetUser.id,
          { url: "https://example.com/foto.png", publicId: null },
          { actorUserId: targetUser.id },
        );

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}/photo`,
          {
            method: "DELETE",
            headers: { Cookie: `session_id=${session.token}` },
          },
        );
        expect(response.status).toBe(403);

        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message:
            "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
          action:
            "Peça a alteração a alguém com um perfil de acesso de nível maior.",
          status_code: 403,
        });
        expect((await user.findOneById(targetUser.id)).profile_photo_url).toBe(
          "https://example.com/foto.png",
        );
      },
    );
  });
});
