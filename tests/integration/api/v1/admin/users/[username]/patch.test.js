import orchestrator from "tests/orchestrator.js";
import feature from "@/models/feature.js";
import position from "@/models/position.js";
import user from "@/models/user.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

// Sem um administrador com todas as permissões protegidas, a trava de "último
// administrador" bloqueia a alteração de features.
async function createAdministrator() {
  const protectedFeatures = (await feature.findAll())
    .filter((item) => item.is_protected)
    .map((item) => item.name);
  return orchestrator.createUserWithFeatures([
    ...protectedFeatures,
    "update:user:features",
  ]);
}

describe("PATCH /api/v1/admin/users/[username]", () => {
  describe("Usuário anônimo", () => {
    test("Alterando os dados de um usuário", async () => {
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: "changedByAnonymous" }),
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

  describe("Usuário padrão", () => {
    test("Alterando as permissões de outro usuário", async () => {
      const { session } = await orchestrator.createUserWithFeatures([]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["update:user:others"] }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:features".',
        status_code: 403,
      });
    });
  });

  describe("Usuário privilegiado", () => {
    test("Alterando dados gerais com apenas a feature de editar outros usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ username: "generalEditorUpdated" }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).username).toBe("generalEditorUpdated");
      expect((await user.findOneById(targetUser.id)).username).toBe(
        "generalEditorUpdated",
      );
    });

    test("Alterando permissões com apenas a feature de editar outros usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["update:user:others"] }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:features".',
        status_code: 403,
      });
      expect((await user.findOneById(targetUser.id)).features).toEqual(
        targetUser.features,
      );
    });

    test("Alterando permissões com apenas a feature de editar permissões", async () => {
      await createAdministrator();
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:features",
      ]);
      // O e-mail com sublinhado não pode impedir a alteração.
      const targetUser = await orchestrator.createUser({
        email: "usuario_teste@exemplo.com",
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:status:all"] }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).features).toEqual(["read:status:all"]);
      expect((await user.findOneById(targetUser.id)).features).toEqual([
        "read:status:all",
      ]);
    });

    test("Alterando dados gerais e permissões juntos com apenas a feature de editar permissões", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:features",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            username: "featureManagerMustNotRename",
            features: ["read:status:all"],
          }),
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
      expect(await user.findOneById(targetUser.id)).toMatchObject({
        username: targetUser.username,
        features: targetUser.features,
      });
    });

    test("Alterando os dados e as permissões de outro usuário", async () => {
      const { session } = await createAdministrator();
      const targetUser = await orchestrator.createUser();
      const newPassword = "Senha-" + "Atualizada-" + "Segura-" + "123!!";

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            name: "Nome Atualizado",
            username: "adminUpdatedUsername",
            email: "admin-updated@example.com",
            password: newPassword,
            features: ["update:user:others", "read:status:all"],
          }),
        },
      );
      expect(response.status).toBe(200);
      expect(response.headers.getSetCookie()).toEqual([]);

      const responseBody = await response.json();
      const expectedUser = {
        id: targetUser.id,
        name: "Nome Atualizado",
        username: "adminUpdatedUsername",
        email: "admin-updated@example.com",
        features: ["update:user:others", "read:status:all"],
      };

      expect(responseBody).toMatchObject(expectedUser);
      expect(responseBody).not.toHaveProperty("password");

      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser).toMatchObject(expectedUser);
      expect(updatedUser.password).not.toBe(targetUser.password);
    });

    test("Atribuindo um cargo cadastrado", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const targetUser = await orchestrator.createUser();
      await position.create({ name: "Analista Administrativo" });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ position: "Analista Administrativo" }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).position).toBe("Analista Administrativo");
      expect((await user.findOneById(targetUser.id)).position).toBe(
        "Analista Administrativo",
      );
    });

    test("Atribuindo um cargo excluído", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const targetUser = await orchestrator.createUser();
      const deletedPosition = await position.create({
        name: "Cargo desativado",
      });
      await position.delete(deletedPosition.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ position: "Cargo desativado" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O cargo informado não existe ou está inativo.",
        action: "Selecione um cargo ativo na lista de cargos cadastrados.",
        status_code: 400,
      });
      expect((await user.findOneById(targetUser.id)).position).toBe(
        targetUser.position,
      );
    });

    test.each([
      ["a senha", { password: "Senha-" + "Do-" + "Invasor-" + "123!!" }],
      ["o e-mail", { email: "invasor@example.com" }],
    ])("Trocando %s de quem tem mais permissões", async (field, body) => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const { user: administrator } = await orchestrator.createUserWithFeatures(
        ["update:user:others", "update:user:features"],
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${administrator.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(body),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message:
          "Você não pode alterar o e-mail ou a senha de um usuário com permissões que você não possui.",
        action: "Peça a alteração a um administrador com essas permissões.",
        status_code: 403,
      });
      expect(await user.findOneById(administrator.id)).toMatchObject({
        password: administrator.password,
        email: administrator.email,
      });
    });

    test("Trocando a própria senha, com novo cookie e as outras sessões encerradas", async () => {
      const currentPassword = "Senha-" + "Atual-" + "Segura-" + "123!!";
      const newPassword = "Senha-" + "Nova-" + "Segura-" + "456!!";
      const privilegedUser = await orchestrator.createUser({
        password: currentPassword,
      });
      await orchestrator.activateUser(privilegedUser);
      await orchestrator.addFeaturesToUser(privilegedUser, [
        "update:user:others",
      ]);
      const session = await orchestrator.createSession(privilegedUser);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${privilegedUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            password: newPassword,
            current_password: currentPassword,
          }),
        },
      );
      expect(response.status).toBe(200);

      const newSessionCookie = orchestrator.getSessionCookieObject(response);
      for (const [token, status] of [
        [session.token, 401],
        [newSessionCookie.value, 200],
      ]) {
        const sessionResponse = await fetch(`${orchestrator.API_URL}/user`, {
          headers: { Cookie: `session_id=${token}` },
        });
        expect(sessionResponse.status).toBe(status);
      }
    });

    test("Trocando a própria senha sem informar a atual", async () => {
      const { user: privilegedUser, session } =
        await orchestrator.createUserWithFeatures(["update:user:others"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${privilegedUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            password: "Senha-" + "Nova-" + "Segura-" + "456!!",
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "A senha atual não confere.",
        action: "Informe sua senha atual para alterar o e-mail ou a senha.",
        status_code: 400,
      });
      expect((await user.findOneById(privilegedUser.id)).password).toBe(
        privilegedUser.password,
      );
    });

    test("Alterando as próprias permissões", async () => {
      const { user: administrator, session } = await createAdministrator();
      const { features } = await user.findOneById(administrator.id);
      const newFeatures = [
        ...features.filter((name) => name !== "update:pocket_collection"),
        "read:status:all",
      ];

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${administrator.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: newFeatures }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).features).toEqual([
        ...new Set(newFeatures),
      ]);
      expect((await user.findOneById(administrator.id)).features).toEqual([
        ...new Set(newFeatures),
      ]);
    });

    test("Retirando de si uma feature que o próprio usuário não pode remover", async () => {
      const { user: featureManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:features"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${featureManager.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            features: ["create:session", "update:user", "update:user:features"],
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "As seguintes features não podem ser removidas deste usuário: read:session.",
        action:
          "Uma feature não removível pode ser atribuída, mas não pode ser retirada pelo próprio usuário.",
        status_code: 400,
      });
    });

    test("Retirando de outro usuário uma feature que ele mesmo não pode remover", async () => {
      const { session } = await createAdministrator();
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
      );
      const { features } = await user.findOneById(targetUser.id);
      expect(features).toContain("read:session");

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:activation_token"] }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).features).toEqual([
        "read:activation_token",
      ]);
      expect((await user.findOneById(targetUser.id)).features).toEqual([
        "read:activation_token",
      ]);
    });

    test("Atribuindo uma feature criada pela administração", async () => {
      const { session } = await createAdministrator();
      const targetUser = await orchestrator.createUser();
      await feature.create({
        name: "read:dynamicreports",
        label: "Consultar relatórios dinâmicos",
        group_name: "Relatórios",
        description: "Permite consultar relatórios criados dinamicamente.",
        is_privileged: true,
      });

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            features: ["read:activation_token", "read:dynamicreports"],
          }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.features).toEqual([
        "read:activation_token",
        "read:dynamicreports",
      ]);
      expect(responseBody.privileged_features).toEqual(["read:dynamicreports"]);
      expect((await user.findOneById(targetUser.id)).features).toEqual([
        "read:activation_token",
        "read:dynamicreports",
      ]);
    });

    test("Atribuindo uma feature inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:features",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["feature:inexistente"] }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "As features a seguir não são reconhecidas ou estão excluídas: feature:inexistente.",
        action: "Selecione apenas features ativas no sistema.",
        status_code: 400,
      });
    });

    test("Atribuindo uma feature excluída", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:features",
      ]);
      const targetUser = await orchestrator.createUser();
      const deletedFeature = await feature.create({
        name: "read:deletedreports",
        label: "Consultar relatórios excluídos",
        group_name: "Relatórios",
        description: "Feature usada para validar exclusão lógica.",
      });
      await feature.delete(deletedFeature.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            features: ["read:activation_token", "read:deletedreports"],
          }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message:
          "As features a seguir não são reconhecidas ou estão excluídas: read:deletedreports.",
        action: "Selecione apenas features ativas no sistema.",
        status_code: 400,
      });
    });

    test("Com corpo que não é um objeto", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify(["username"]),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O corpo da requisição deve ser um objeto JSON.",
        action: "Envie um objeto com os campos a serem alterados.",
        status_code: 400,
      });
    });

    test("Com nome de usuário inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
      ]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/UsuarioInexistente`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ name: "Nome Atualizado" }),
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

    test("Retirando do último administrador ativo uma permissão protegida", async () => {
      await orchestrator.clearDatabase();
      await orchestrator.runPendingMigrations();
      await feature.create({
        name: "read:protectedreports",
        label: "Consultar relatórios protegidos",
        group_name: "Relatórios",
        description: "Feature protegida criada dinamicamente para o teste.",
        is_protected: true,
      });
      const { user: administrator, session } = await createAdministrator();
      const { features } = await user.findOneById(administrator.id);

      // Um segundo administrador que não consegue entrar não conta.
      const { user: bannedAdministrator } = await createAdministrator();
      await user.setBanStatus(
        bannedAdministrator.username,
        true,
        administrator.id,
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${administrator.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            features: features.filter(
              (name) => name !== "read:protectedreports",
            ),
          }),
        },
      );
      expect(response.status).toBe(409);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ConflictError",
        message:
          "Esta alteração não pode ser realizada porque deixaria o sistema sem um administrador com todas as permissões protegidas.",
        action:
          "Atribua todas as permissões protegidas a outro usuário antes de tentar novamente.",
        status_code: 409,
      });
    });
  });
});
