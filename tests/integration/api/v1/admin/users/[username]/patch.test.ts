import { setTimeout } from "node:timers/promises";

import orchestrator from "@/tests/orchestrator.ts";
import {
  ADMIN_ROLE_ID,
  DEFAULT_ROLE_ID,
  ESSENTIAL_FEATURES,
  type Feature,
} from "@/configs/features.ts";
import position from "@/models/position.ts";
import database from "@/infra/database.ts";
import user from "@/models/user.ts";

const MANAGEMENT_FEATURES: Feature[] = [
  "update:user:others",
  "update:user:features",
  "update:user:role",
];

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:features", "read:status:all"],
        { level: 10 },
      );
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
      const newFeatures = ["read:status:all", "read:activation_token"];
      expect((await response.json()).features).toEqual(newFeatures);
      expect((await user.findOneById(targetUser.id)).features).toEqual(
        newFeatures,
      );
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
      const { session } = await orchestrator.createAdministrator();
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
        features: [
          "update:user:others",
          "read:status:all",
          "read:activation_token",
        ],
      };

      expect(responseBody).toEqual({
        ...expectedUser,
        standalone_features: expectedUser.features,
        role: null,
        privileged_features: responseBody.privileged_features,
        banned_at: null,
        timeout_until: null,
        created_at: targetUser.created_at.toISOString(),
        updated_at: responseBody.updated_at,
      });
      expect(responseBody.privileged_features.toSorted()).toEqual([
        "read:status:all",
        "update:user:others",
      ]);
      expect(
        responseBody.updated_at > targetUser.updated_at.toISOString(),
      ).toBe(true);

      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser).toMatchObject(expectedUser);
      expect(updatedUser.password).not.toBe(targetUser.password);
    });

    test("Atribuindo um cargo cadastrado", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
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
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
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
        [newSessionCookie!.value, 200],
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
      const { user: administrator, session } =
        await orchestrator.createUserWithFeatures([
          "update:user:features",
          "read:audit",
          "read:status:all",
        ]);
      await orchestrator.removeRoleFromUser(administrator);
      const { features } = await user.findOneById(administrator.id);
      const newFeatures = [...features.filter((name) => name !== "read:audit")];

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
      await orchestrator.removeRoleFromUser(featureManager);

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
      const { session } = await orchestrator.createAdministrator();
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
      );
      await orchestrator.removeRoleFromUser(targetUser);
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
          body: JSON.stringify({ features: ["create:session"] }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).features).toEqual(["create:session"]);
      expect((await user.findOneById(targetUser.id)).features).toEqual([
        "create:session",
      ]);
    });

    test("Dando features a uma conta que tem uma feature oculta, que é mantida", async () => {
      const { session } = await orchestrator.createAdministrator();
      const targetUser = await orchestrator.createUser();
      expect(targetUser.features).toEqual(["read:activation_token"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:usage"] }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.features).toEqual([
        "read:usage",
        "read:activation_token",
      ]);
      expect(responseBody.privileged_features).toEqual(["read:usage"]);
    });

    test("Com features que não são textos", async () => {
      const { session } = await orchestrator.createAdministrator();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          // Objetos que o JavaScript não consegue converter em texto.
          body: JSON.stringify({
            features: [{ toString: 1 }, { toString: 1 }],
          }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: "O campo features deve ser uma lista de permissões.",
        action: "Envie uma lista de features válidas.",
        status_code: 400,
      });
    });

    test("Atribuindo a mesma feature duas vezes", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:features", "read:usage"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:usage", "read:usage"] }),
        },
      );
      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.standalone_features).toEqual([
        "read:usage",
        "read:activation_token",
      ]);
    });

    test("Atribuindo uma feature inexistente", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:features"],
        { level: 10 },
      );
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
          "As features a seguir não existem ou não podem ser dadas pela administração: feature:inexistente.",
        action: "Selecione apenas features da lista.",
        status_code: 400,
      });
    });

    test.each([
      ["oculta", "create:user"],
      ["excluída", "read:feature"],
    ])("Atribuindo uma feature %s", async (_situation, name) => {
      const { session } = await orchestrator.createAdministrator();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ features: ["read:usage", name] }),
        },
      );
      expect(response.status).toBe(400);

      expect(await response.json()).toEqual({
        name: "ValidationError",
        message: `As features a seguir não existem ou não podem ser dadas pela administração: ${name}.`,
        action: "Selecione apenas features da lista.",
        status_code: 400,
      });
      expect((await user.findOneById(targetUser.id)).features).toEqual([
        "read:activation_token",
      ]);
    });

    test("Dando um perfil de acesso a outro usuário, com efeito imediato nas permissões", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:role", "read:usage"],
        { level: 10 },
      );
      const { user: targetUser, session: targetSession } =
        await orchestrator.createUserWithFeatures([]);
      const role = await orchestrator.createRole(["read:usage"]);
      const usageRequest = () =>
        fetch(`${orchestrator.API_URL}/admin/usage`, {
          headers: { Cookie: `session_id=${targetSession.token}` },
        });
      expect((await usageRequest()).status).toBe(403);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: role.id }),
        },
      );
      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        features: [...ESSENTIAL_FEATURES, "read:usage"],
        standalone_features: ESSENTIAL_FEATURES,
        role: { id: role.id, name: role.name },
      });
      expect((await usageRequest()).status).toBe(200);
    });

    test("Retirando o perfil de acesso, com as features avulsas mantidas", async () => {
      const { session } = await orchestrator.createAdministrator();
      const { user: targetUser } = await orchestrator.createUserWithFeatures([
        "read:usage",
      ]);
      const role = await orchestrator.createRole(["read:usage", "read:audit"]);
      await orchestrator.giveRoleToUser(targetUser, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: null }),
        },
      );
      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        features: [...ESSENTIAL_FEATURES, "read:usage"],
        role: null,
      });
    });

    test("Dando um perfil de acesso sem a feature de gerenciar perfis de acesso de usuários", async () => {
      const { session } = await orchestrator.createUserWithFeatures([
        "update:user:others",
        "update:user:features",
      ]);
      const targetUser = await orchestrator.createUser();
      const role = await orchestrator.createRole(["read:usage"]);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: role.id }),
        },
      );
      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action:
          'Verifique se o seu usuário possui a feature "update:user:role".',
        status_code: 403,
      });
    });

    test.each([
      ["que não existe", "99999999-9999-4999-8999-999999999999"],
      ["com ID inválido", "suporte"],
    ])("Dando um perfil de acesso %s", async (_situation, roleId) => {
      const { session } = await orchestrator.createAdministrator();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: roleId }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O perfil de acesso informado não existe ou foi excluído.",
        action: "Atualize a lista de perfis de acesso e escolha outro.",
        status_code: 400,
      });
    });

    test.each<[string, Feature[], Feature[]]>([
      ["Dando avulsa", [], ["read:usage"]],
      ["Retirando das avulsas", ["read:usage"], []],
    ])(
      "%s uma feature que o perfil de acesso já dá",
      async (_situation, currentFeatures, newFeatures) => {
        const { session } = await orchestrator.createAdministrator();
        const { user: targetUser } =
          await orchestrator.createUserWithFeatures(currentFeatures);
        const role = await orchestrator.createRole(["read:usage"]);
        await orchestrator.giveRoleToUser(targetUser, role);

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${session.token}`,
            },
            body: JSON.stringify({
              features: [...ESSENTIAL_FEATURES, ...newFeatures],
            }),
          },
        );
        expect(response.status).toBe(400);

        const responseBody = await response.json();

        expect(responseBody).toEqual({
          name: "ValidationError",
          message: `As features a seguir são dadas pelo perfil de acesso ${role.name} e não podem ser alteradas separadamente: read:usage.`,
          action:
            "Altere as features do perfil de acesso ou troque o perfil de acesso do usuário.",
          status_code: 400,
        });
        expect(
          (await user.findOneById(targetUser.id)).standalone_features,
        ).toEqual([...ESSENTIAL_FEATURES, ...currentFeatures]);
      },
    );

    test("Trocando o perfil de acesso e dando avulsa a feature que só o perfil de acesso antigo dava", async () => {
      const { session } = await orchestrator.createAdministrator();
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
      );
      await orchestrator.giveRoleToUser(
        targetUser,
        await orchestrator.createRole(["read:usage"]),
      );
      const newRole = await orchestrator.createRole(["read:audit"]);
      const newFeatures = [...ESSENTIAL_FEATURES, "read:usage"];

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: newRole.id, features: newFeatures }),
        },
      );
      expect(response.status).toBe(200);

      expect(await response.json()).toMatchObject({
        features: [...newFeatures, "read:audit"],
        standalone_features: newFeatures,
      });
    });

    test("Retirando de si o perfil de acesso que dá uma feature que o próprio usuário não pode remover", async () => {
      const { user: administrator, session } =
        await orchestrator.createUserWithFeatures(["update:user:role"]);
      const { features } = await user.findOneById(administrator.id);
      const role = await orchestrator.createRole(["read:session"]);
      await user.setFeatures(
        administrator.id,
        features.filter((name) => name !== "read:session"),
      );
      await orchestrator.giveRoleToUser(administrator, role);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${administrator.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: null }),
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

    test("Com email inválido", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ email: "emailInvalido" }),
        },
      );
      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O e-mail informado não possui um formato válido.",
        action:
          "Verifique se digitou o e-mail corretamente (ex: nome@dominio.com).",
        status_code: 400,
      });
    });

    test("Com corpo que não é um objeto", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10 },
      );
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

    test("Retirando de si o perfil de acesso do último Administrador geral que consegue entrar", async () => {
      await orchestrator.clearDatabase();
      await orchestrator.runPendingMigrations();
      const { user: administrator, session } =
        await orchestrator.createAdministrator();
      // Um segundo administrador que não consegue entrar não conta.
      const { user: bannedAdministrator } =
        await orchestrator.createAdministrator();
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
          body: JSON.stringify({ role_id: DEFAULT_ROLE_ID }),
        },
      );
      expect(response.status).toBe(409);

      expect(await response.json()).toEqual({
        name: "ConflictError",
        message:
          "Esta alteração não pode ser realizada porque deixaria o site sem um Administrador geral.",
        action:
          "Dê o perfil de acesso Administrador geral a outra conta antes de tentar novamente.",
        status_code: 409,
      });
      expect((await user.findOneById(administrator.id)).role!.id).toBe(
        ADMIN_ROLE_ID,
      );
    });

    test("Trocando o próprio perfil de acesso de Administrador geral, com outro administrador ativo", async () => {
      const { user: administrator, session } =
        await orchestrator.createAdministrator();
      await orchestrator.createAdministrator();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${administrator.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: DEFAULT_ROLE_ID }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).role.id).toBe(DEFAULT_ROLE_ID);
    });

    test.each([
      ["o nome de uma conta de nível igual", 10, { name: "Outro Nome" }],
      ["o nome de uma conta de nível superior", 9, { name: "Outro Nome" }],
      [
        "a senha de uma conta de nível superior",
        9,
        { password: "Senha-" + "Do-" + "Invasor-" + "123!!" },
      ],
      ["o cargo de uma conta de nível superior", 9, { position: "Fiscal" }],
      ["as features de uma conta de nível igual", 10, { features: [] }],
      ["o perfil de acesso de uma conta de nível igual", 10, { role_id: null }],
      [
        "o perfil de acesso de uma conta de nível superior",
        9,
        { role_id: DEFAULT_ROLE_ID },
      ],
    ])("Alterando %s", async (_situation, level, body) => {
      const { session } = await orchestrator.createUserWithFeatures(
        MANAGEMENT_FEATURES,
        // A edição do mesmo nível não alcança quem está acima.
        { level, can_edit_same_level: level === 9 },
      );
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        ["read:usage"],
        { level: 10 },
      );
      const userBefore = await user.findOneById(targetUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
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

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message:
          "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
        action:
          "Peça a alteração a alguém com um perfil de acesso de nível maior.",
        status_code: 403,
      });
      expect(await user.findOneById(targetUser.id)).toEqual(userBefore);
    });

    test("Alterando os dados básicos de uma conta do mesmo nível, com essa edição liberada", async () => {
      const { session } = await orchestrator.createUserWithFeatures(
        ["update:user:others"],
        { level: 10, can_edit_same_level: true },
      );
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
        { level: 10 },
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            name: "Nome Corrigido",
            password: "Senha-" + "Nova-" + "Segura-" + "123!!",
            // Reenviado sem mudança: não conta como troca de e-mail.
            email: targetUser.email,
          }),
        },
      );
      expect(response.status).toBe(200);

      const updatedUser = await user.findOneById(targetUser.id);
      expect(updatedUser.name).toBe("Nome Corrigido");
      expect(updatedUser.password).not.toBe(targetUser.password);
    });

    test.each([
      ["o e-mail", { email: "invasor@example.com" }],
      ["o cargo", { position: "Fiscal" }],
      ["as features", { features: [] }],
      ["o perfil de acesso", { role_id: null }],
    ])(
      "Alterando %s de uma conta do mesmo nível, com a edição básica liberada",
      async (_field, body) => {
        const { session } = await orchestrator.createUserWithFeatures(
          MANAGEMENT_FEATURES,
          { level: 10, can_edit_same_level: true },
        );
        const { user: targetUser } = await orchestrator.createUserWithFeatures(
          ["read:usage"],
          { level: 10 },
        );
        const userBefore = await user.findOneById(targetUser.id);

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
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

        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message:
            "Em contas do mesmo nível, você só pode alterar o nome, o nome de usuário, a foto e a senha.",
          action:
            "Peça a alteração a alguém com um perfil de acesso de nível maior.",
          status_code: 403,
        });
        expect(await user.findOneById(targetUser.id)).toEqual(userBefore);
      },
    );

    test.each([
      ["a outro usuário um perfil de acesso de nível igual", 10, false],
      ["a outro usuário um perfil de acesso de nível superior", 11, false],
      ["a si mesmo um perfil de acesso de nível igual", 10, true],
      ["a si mesmo o perfil de acesso de Administrador geral", 100, true],
    ])("Dando %s", async (_situation, level, isSelf) => {
      const { user: roleManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:role"], {
          level: 10,
        });
      const targetUser = isSelf ? roleManager : await orchestrator.createUser();
      const role =
        level === 100
          ? { id: ADMIN_ROLE_ID }
          : await orchestrator.createRole([], { level });
      const userBefore = await user.findOneById(targetUser.id);

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: role.id }),
        },
      );
      expect(response.status).toBe(403);

      expect(await response.json()).toEqual({
        name: "ForbiddenError",
        message: "Você só pode dar perfis de acesso de nível menor que o seu.",
        action: "Escolha um perfil de acesso de nível menor.",
        status_code: 403,
      });
      expect(await user.findOneById(targetUser.id)).toEqual(userBefore);
    });

    test.each([
      ["em um perfil de acesso, a outro usuário", false, true],
      ["avulsa, a outro usuário", false, false],
      ["avulsa, a si mesmo", true, false],
    ])(
      "Dando uma feature que não possui, %s",
      async (_situation, isSelf, isFromRole) => {
        const { user: roleManager, session } =
          await orchestrator.createUserWithFeatures(MANAGEMENT_FEATURES, {
            level: 10,
          });
        const targetUser = isSelf
          ? roleManager
          : await orchestrator.createUser();
        const role = await orchestrator.createRole(["read:audit"]);
        const userBefore = await user.findOneById(targetUser.id);

        const response = await fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${session.token}`,
            },
            body: JSON.stringify(
              isFromRole
                ? { role_id: role.id }
                : {
                    features: [...userBefore.standalone_features, "read:audit"],
                  },
            ),
          },
        );
        expect(response.status).toBe(403);

        expect(await response.json()).toEqual({
          name: "ForbiddenError",
          message: "Você não pode dar features que não possui: read:audit.",
          action: "Retire essas features ou peça a alteração a quem as possui.",
          status_code: 403,
        });
        expect(await user.findOneById(targetUser.id)).toEqual(userBefore);
      },
    );

    test("Dando o perfil de acesso Usuário, mesmo sem ter as features dele", async () => {
      const { user: roleManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:role"], {
          level: 10,
        });
      // Fica sem `update:user`, que o perfil de acesso Usuário dá.
      await orchestrator.giveRoleToUser(
        roleManager,
        await orchestrator.createRole(["read:session"], { level: 10 }),
      );
      await user.setFeatures(roleManager.id, ["update:user:role"]);
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
        { level: 9 },
      );

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: DEFAULT_ROLE_ID }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).role.id).toBe(DEFAULT_ROLE_ID);
    });

    test("Dando o perfil de acesso de Administrador geral, sendo um deles", async () => {
      const { session } = await orchestrator.createAdministrator();
      const targetUser = await orchestrator.createUser();

      const response = await fetch(
        `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ role_id: ADMIN_ROLE_ID }),
        },
      );
      expect(response.status).toBe(200);
      expect((await response.json()).role.level).toBe(100);
    });

    test("Perdendo o perfil de acesso enquanto o pedido esperava", async () => {
      const { user: roleManager, session } =
        await orchestrator.createUserWithFeatures(["update:user:others"], {
          level: 10,
        });
      const { user: targetUser } = await orchestrator.createUserWithFeatures(
        [],
      );
      let update!: Promise<Response>;

      await database.transaction(async (client) => {
        await user.lockPermissionChanges(client);
        update = fetch(
          `${orchestrator.API_URL}/admin/users/${targetUser.username}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Cookie: `session_id=${session.token}`,
            },
            body: JSON.stringify({ name: "Outro Nome" }),
          },
        );
        // Tempo para o pedido chegar à trava, depois de já ter lido quem o fez.
        await setTimeout(500);
        await client.query({
          text: `
            UPDATE
              users
            SET
              role_id = $2
            WHERE
              id = $1
          ;`,
          values: [roleManager.id, DEFAULT_ROLE_ID],
        });
      });
      const response = await update;
      expect(response!.status).toBe(403);

      expect(await response!.json()).toEqual({
        name: "ForbiddenError",
        message:
          "Você não pode alterar uma conta com perfil de acesso de nível igual ou superior ao seu.",
        action:
          "Peça a alteração a alguém com um perfil de acesso de nível maior.",
        status_code: 403,
      });
      expect((await user.findOneById(targetUser.id)).name).toBe(
        targetUser.name,
      );
    });
  });
});
