import { InternalServerError } from "@/infra/errors.js";
import authorization from "@/models/authorization.js";

describe("models/authorization.js", () => {
  describe(".can()", () => {
    test("Sem usuário", () => {
      expect(() => authorization.can()).toThrow(InternalServerError);
    });

    test("Usuário sem `features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };
      expect(() => authorization.can(createdUser)).toThrow(InternalServerError);
    });

    test("Com uma feature atribuída ao usuário", () => {
      const createdUser = {
        features: ["read:dynamicreports"],
      };

      expect(authorization.can(createdUser, "read:dynamicreports")).toBe(true);
    });

    test("Com uma feature que não foi atribuída ao usuário", () => {
      expect(authorization.can({ features: [] }, "read:dynamicreports")).toBe(
        false,
      );
    });

    test("Sem informar uma feature válida", () => {
      const createdUser = { features: [] };

      expect(() => authorization.can(createdUser)).toThrow(InternalServerError);
    });

    test("Com update:user e o próprio recurso", () => {
      const currentUser = { id: "user-1", features: ["update:user"] };
      const resource = { id: "user-1" };

      expect(authorization.can(currentUser, "update:user", resource)).toBe(
        true,
      );
    });

    test("Com update:user e outro recurso sem a permissão administrativa", () => {
      const currentUser = { id: "user-1", features: ["update:user"] };
      const resource = { id: "user-2" };

      expect(authorization.can(currentUser, "update:user", resource)).toBe(
        false,
      );
    });

    test("Com update:user e outro recurso com a permissão administrativa", () => {
      const currentUser = {
        id: "user-1",
        features: ["update:user", "update:user:others"],
      };
      const resource = { id: "user-2" };

      expect(authorization.can(currentUser, "update:user", resource)).toBe(
        true,
      );
    });

    test("update:certificate permite editar somente a própria certidão", () => {
      const user = { id: "user-1", features: ["update:certificate"] };

      expect(
        authorization.can(user, "update:certificate", { user_id: "user-1" }),
      ).toBe(true);
      expect(
        authorization.can(user, "update:certificate", { user_id: "user-2" }),
      ).toBe(false);
    });

    test("update:certificate:others sozinho permite editar qualquer certidão", () => {
      const user = { id: "user-1", features: ["update:certificate:others"] };

      expect(
        authorization.can(user, "update:certificate", { user_id: "user-1" }),
      ).toBe(true);
      expect(
        authorization.can(user, "update:certificate", { user_id: "user-2" }),
      ).toBe(true);
    });

    test("Sem as permissões de edição, nenhuma certidão pode ser alterada", () => {
      const user = { id: "user-1", features: ["read:certificate"] };

      expect(
        authorization.can(user, "update:certificate", { user_id: "user-1" }),
      ).toBe(false);
      expect(
        authorization.can(user, "update:certificate", { user_id: "user-2" }),
      ).toBe(false);
    });

    test.each(["read:character", "update:character", "delete:character"])(
      "%s vale só para o personagem do próprio usuário",
      (feature) => {
        const user = { id: "user-1", features: [feature] };

        expect(authorization.can(user, feature, { user_id: "user-1" })).toBe(
          true,
        );
        expect(authorization.can(user, feature, { user_id: "user-2" })).toBe(
          false,
        );
      },
    );

    test("Sem a feature, nem o próprio personagem é permitido", () => {
      const user = { id: "user-1", features: ["read:session"] };

      expect(
        authorization.can(user, "read:character", { user_id: "user-1" }),
      ).toBe(false);
      expect(authorization.can(user, "read:character")).toBe(false);
    });

    test("Personagem sem recurso, vale apenas a feature (checagem de rota)", () => {
      const user = { id: "user-1", features: ["create:character"] };

      expect(authorization.can(user, "create:character")).toBe(true);
    });

    test("Usuário sem id nunca é dono de um personagem", () => {
      const user = { features: ["read:character"] };

      expect(
        authorization.can(user, "read:character", { user_id: undefined }),
      ).toBe(false);
    });
  });

  describe(".canChangeCredentials()", () => {
    const user = { id: "user-1", features: ["read:audit"] };

    test("Na própria conta", () => {
      expect(
        authorization.canChangeCredentials(user, {
          id: "user-1",
          privileged_features: ["read:user:others"],
        }),
      ).toBe(true);
    });

    test("Em conta sem privilégios ou só com os que o usuário já tem", () => {
      expect(authorization.canChangeCredentials(user, { id: "user-2" })).toBe(
        true,
      );
      expect(
        authorization.canChangeCredentials(user, {
          id: "user-2",
          privileged_features: ["read:audit"],
        }),
      ).toBe(true);
    });

    test("Em conta com um privilégio que o usuário não tem", () => {
      expect(
        authorization.canChangeCredentials(user, {
          id: "user-2",
          privileged_features: ["read:audit", "read:user:others"],
        }),
      ).toBe(false);
    });
  });

  describe(".filterOutput()", () => {
    test("Sem usuário", () => {
      expect(() => authorization.filterOutput()).toThrow(InternalServerError);
    });

    test("Usuário sem `features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };
      expect(() => authorization.filterOutput(createdUser)).toThrow(
        InternalServerError,
      );
    });

    test("Sem informar uma feature válida", () => {
      const createdUser = { features: [] };

      expect(() => authorization.filterOutput(createdUser)).toThrow(
        InternalServerError,
      );
    });

    test("Com usuário e `feature`, mas sem `resource`", () => {
      const createdUser = {
        features: [],
      };
      expect(() => {
        authorization.filterOutput(createdUser, "read:user");
      }).toThrow(InternalServerError);
    });

    test("read:user de outro usuário não expõe e-mail, senha nem features", () => {
      const createdUser = {
        features: ["read:user"],
      };

      const resource = {
        id: 1,
        username: "resource",
        features: ["read:user"],
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        email: "resource@example.com",
        password: "senha" + "-do-" + "recurso",
      };

      const result = authorization.filterOutput(
        createdUser,
        "read:user",
        resource,
      );

      expect(result).toEqual({
        id: 1,
        username: "resource",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      });
    });

    test("read:usage expõe somente os totais por item, por dia e os gerais", () => {
      const result = authorization.filterOutput(
        { features: [] },
        "read:usage",
        {
          period_days: 30,
          kind: "tool",
          slug: "qr-code",
          total: 9,
          by_item: [{ kind: "tool", slug: "qr-code", total: 9, extra: "x" }],
          by_day: [{ day: "2026-11-29", total: 9, extra: "x" }],
          usage_by_month: [{ month: "2026-11", total: 9, extra: "x" }],
          certificates: {
            current_month: 2,
            period_total: 3,
            by_month: [{ month: "2026-11", total: 2, user_id: "x" }],
          },
          users: { total: 5, new_in_period: 1, email: "x" },
          pocket: { cards_total: 40, users_total: 2, email: "x" },
          characters: {
            current_month: 4,
            period_total: 6,
            by_month: [{ month: "2026-11", total: 4, user_id: "x" }],
          },
          internal: "não deve sair",
        },
      );

      expect(result).toEqual({
        period_days: 30,
        kind: "tool",
        slug: "qr-code",
        total: 9,
        by_item: [{ kind: "tool", slug: "qr-code", total: 9 }],
        by_day: [{ day: "2026-11-29", total: 9 }],
        usage_by_month: [{ month: "2026-11", total: 9 }],
        certificates: {
          current_month: 2,
          period_total: 3,
          by_month: [{ month: "2026-11", total: 2 }],
        },
        users: { total: 5, new_in_period: 1 },
        pocket: { cards_total: 40, users_total: 2 },
        characters: {
          current_month: 4,
          period_total: 6,
          by_month: [{ month: "2026-11", total: 4 }],
        },
      });
    });

    test("read:usage_summary expõe somente os números agregados", () => {
      const result = authorization.filterOutput(
        { features: [] },
        "read:usage_summary",
        {
          generated_at: "2026-11-29T20:00:00.000Z",
          certificates: {
            current_month: 2,
            by_month: [{ month: "2026-11", total: 2, user_id: "x" }],
          },
          top_usage: {
            period_days: 30,
            items: [{ kind: "tool", slug: "qr-code", total: 4, extra: "x" }],
          },
          users_total: 3,
          pocket_cards_total: 10,
          characters_total: 7,
          internal: "não deve sair",
        },
      );

      expect(result).toEqual({
        generated_at: "2026-11-29T20:00:00.000Z",
        certificates: {
          current_month: 2,
          by_month: [{ month: "2026-11", total: 2 }],
        },
        top_usage: {
          period_days: 30,
          items: [{ kind: "tool", slug: "qr-code", total: 4 }],
        },
        users_total: 3,
        pocket_cards_total: 10,
        characters_total: 7,
      });
    });

    test("read:user:others filtra uma lista de usuários e define privilégios vazios", () => {
      const administrator = { features: ["read:user:others"] };
      const resource = [
        {
          id: "user-2",
          username: "outro",
          email: "outro@example.com",
          features: ["read:session"],
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-02T00:00:00Z",
          banned_at: null,
          password: "seg" + "redo",
        },
      ];

      expect(
        authorization.filterOutput(administrator, "read:user:others", resource),
      ).toEqual([
        {
          id: "user-2",
          username: "outro",
          email: "outro@example.com",
          features: ["read:session"],
          privileged_features: [],
          banned_at: null,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-02T00:00:00Z",
        },
      ]);
    });

    test("read:user:self não expõe outro usuário", () => {
      const currentUser = { id: "user-1", features: ["read:user:self"] };
      const resource = { id: "user-2", username: "outro" };

      expect(
        authorization.filterOutput(currentUser, "read:user:self", resource),
      ).toBeUndefined();
    });

    test("read:session não expõe a sessão de outro usuário", () => {
      const currentUser = { id: "user-1", features: ["read:session"] };
      const resource = { id: "session-1", user_id: "user-2" };

      expect(
        authorization.filterOutput(currentUser, "read:session", resource),
      ).toBeUndefined();
    });

    test("read:activation_token retorna somente os campos permitidos", () => {
      const currentUser = { features: ["read:activation_token"] };
      const resource = {
        id: "token-1",
        user_id: "user-1",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:01:00Z",
        expires_at: "2026-01-01T00:15:00Z",
        used_at: null,
        token: "seg" + "redo",
      };

      expect(
        authorization.filterOutput(
          currentUser,
          "read:activation_token",
          resource,
        ),
      ).toEqual({
        id: "token-1",
        user_id: "user-1",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:01:00Z",
        expires_at: "2026-01-01T00:15:00Z",
        used_at: null,
      });
    });

    test("read:migration filtra os campos internos das migrações", () => {
      const currentUser = { features: ["read:migration"] };
      const resource = [
        {
          path: "infra/migrations/001.js",
          name: "001",
          timestamp: 1,
          applied: true,
        },
      ];

      expect(
        authorization.filterOutput(currentUser, "read:migration", resource),
      ).toEqual([
        { path: "infra/migrations/001.js", name: "001", timestamp: 1 },
      ]);
    });

    test("read:status não expõe a versão do banco sem a permissão adicional", () => {
      const currentUser = { features: ["read:status"] };
      const resource = {
        updated_at: "2026-01-01T00:00:00Z",
        dependencies: {
          database: {
            max_connections: 100,
            opened_connections: 1,
            version: "16.0",
          },
        },
      };

      expect(
        authorization.filterOutput(currentUser, "read:status", resource),
      ).toEqual({
        updated_at: "2026-01-01T00:00:00Z",
        dependencies: {
          database: {
            max_connections: 100,
            opened_connections: 1,
          },
        },
      });
    });

    test("read:status expõe a versão do banco com a permissão adicional", () => {
      const currentUser = {
        features: ["read:status", "read:status:all"],
      };
      const resource = {
        updated_at: "2026-01-01T00:00:00Z",
        dependencies: {
          database: {
            max_connections: 100,
            opened_connections: 1,
            version: "16.0",
          },
        },
      };

      expect(
        authorization.filterOutput(currentUser, "read:status", resource)
          .dependencies.database.version,
      ).toBe("16.0");
    });

    test("Feature sem regra de saída específica retorna undefined", () => {
      expect(
        authorization.filterOutput(
          { features: ["read:unknown"] },
          "read:unknown",
          {},
        ),
      ).toBeUndefined();
    });

    test("read:user:self inclui privilégios cadastrados no banco", () => {
      const currentUser = {
        id: "user-1",
        features: ["read:user:self"],
      };
      const userResource = {
        id: "user-1",
        username: "usuario",
        email: "usuario@example.com",
        features: ["read:dynamicreports"],
        privileged_features: ["read:dynamicreports"],
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      };

      const result = authorization.filterOutput(
        currentUser,
        "read:user:self",
        userResource,
      );

      expect(result.privileged_features).toEqual(["read:dynamicreports"]);
    });

    test("`read:audit` retorna somente os campos previstos para auditoria", () => {
      const auditor = { features: ["read:audit"] };
      const event = {
        id: "event-1",
        user_id: "user-1",
        actor_user_id: "admin-1",
        action: "ban",
        username: "usuario",
        email: "usuario@example.com",
        account_created_at: "2026-01-01T00:00:00Z",
        actor_username: "admin",
        actor_email: "admin@example.com",
        created_at: "2026-02-01T00:00:00Z",
        is_currently_banned: true,
        current_banned_at: "2026-02-01T00:00:00Z",
        password: "seg" + "redo",
      };

      const result = authorization.filterOutput(auditor, "read:audit", [event]);

      expect(result).toEqual([
        {
          id: "event-1",
          user_id: "user-1",
          actor_user_id: "admin-1",
          action: "ban",
          username: "usuario",
          email: "usuario@example.com",
          account_created_at: "2026-01-01T00:00:00Z",
          actor_username: "admin",
          actor_email: "admin@example.com",
          created_at: "2026-02-01T00:00:00Z",
          is_currently_banned: true,
          current_banned_at: "2026-02-01T00:00:00Z",
        },
      ]);
    });

    test("`read:session` não devolve o token da sessão", () => {
      const sessionOwner = { id: "user-1", features: ["read:session"] };
      const sessionResource = {
        id: "session-1",
        token: "token" + "-secreto",
        user_id: "user-1",
        expires_at: "2026-02-01T00:00:00Z",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      };

      const result = authorization.filterOutput(
        sessionOwner,
        "read:session",
        sessionResource,
      );

      expect(result).toEqual({
        id: "session-1",
        user_id: "user-1",
        expires_at: "2026-02-01T00:00:00Z",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      });
    });

    test("read:user do próprio usuário inclui as features", () => {
      const currentUser = { id: "user-1", features: ["read:user"] };

      expect(
        authorization.filterOutput(currentUser, "read:user", currentUser),
      ).toMatchObject({ id: "user-1", features: ["read:user"] });
    });

    test("read:character em lista não inclui o JSON da ficha", () => {
      const user = { id: "user-1", features: ["read:character"] };
      const result = authorization.filterOutput(user, "read:character", {
        characters: [
          {
            id: "c1",
            user_id: "user-1",
            name: "Ana",
            schema_version: 1,
            summary: { level: 2 },
            created_at: "a",
            updated_at: "b",
            deleted_at: "x",
          },
        ],
        limit: 10,
        internal: "não deve sair",
      });

      expect(result).toEqual({
        characters: [
          {
            id: "c1",
            name: "Ana",
            schema_version: 1,
            summary: { level: 2 },
            created_at: "a",
            updated_at: "b",
          },
        ],
        limit: 10,
      });
    });

    test("Página de listagem filtra os registros, o resumo e os demais campos", () => {
      expect(
        authorization.filterOutput({ features: [] }, "read:position", {
          total: 1,
          page: 1,
          years: [2026],
          latest_exercise: 2026,
          summary: { bans: 1, unbans: 0, currently_banned: 1, email: "x" },
          internal: "não deve sair",
          records: [{ id: "p1", name: "Agente", deleted_at: null }],
        }),
      ).toEqual({
        total: 1,
        page: 1,
        years: [2026],
        latest_exercise: 2026,
        summary: { bans: 1, unbans: 0, currently_banned: 1 },
        records: [{ id: "p1", name: "Agente" }],
      });
    });

    test("read:mtg_adventure expõe somente os campos das cartas", () => {
      expect(
        authorization.filterOutput({ features: [] }, "read:mtg_adventure", {
          cards: [{ id: "c1", name: "Ilha", prices: { usd: "1" } }],
          internal: "não deve sair",
        }),
      ).toEqual({ cards: [{ id: "c1", name: "Ilha" }] });
    });

    test("create:markdown_ticket filtra o tíquete e a cota", () => {
      expect(
        authorization.filterOutput({ features: [] }, "create:markdown_ticket", {
          ticket: "tiquete",
          expires_at: "a",
          max_bytes: 1,
          user_id: "não deve sair",
          quota: { month: "2026-12", used_bytes: 1, user_id: "não deve sair" },
        }),
      ).toEqual({
        ticket: "tiquete",
        expires_at: "a",
        max_bytes: 1,
        quota: { month: "2026-12", used_bytes: 1 },
      });
    });
  });

  describe(".hasAdminAccess()", () => {
    test("Usuário sem features privilegiadas", () => {
      expect(
        authorization.hasAdminAccess({
          features: ["read:user"],
          privileged_features: [],
        }),
      ).toBe(false);
    });

    test("Usuário com qualquer feature privilegiada", () => {
      expect(
        authorization.hasAdminAccess({
          features: ["read:status:all"],
          privileged_features: ["read:status:all"],
        }),
      ).toBe(true);
    });

    test("Sem usuário ou sem lista de privilégios", () => {
      expect(authorization.hasAdminAccess()).toBe(false);
      expect(authorization.hasAdminAccess({})).toBe(false);
    });
  });

  describe(".hasAdminSectionAccess()", () => {
    test("Usuário com a feature exigida para a seção", () => {
      expect(
        authorization.hasAdminSectionAccess(
          { features: ["read:user:others"] },
          "users",
        ),
      ).toBe(true);
    });

    test("update:user:others não libera a seção sem read:user:others", () => {
      expect(
        authorization.hasAdminSectionAccess(
          { features: ["update:user:others"] },
          "users",
        ),
      ).toBe(false);
    });

    test("Seção com mais de uma feature aceita, tendo só uma delas", () => {
      expect(
        authorization.hasAdminSectionAccess(
          { features: ["delete:role"] },
          "roles",
        ),
      ).toBe(true);
    });

    test("Seção inexistente", () => {
      expect(
        authorization.hasAdminSectionAccess({ features: [] }, "unknown"),
      ).toBe(false);
    });
  });

  describe(".getAvailableAdminSections()", () => {
    test("Disponibiliza somente as seções autorizadas", () => {
      expect(
        authorization
          .getAvailableAdminSections({ features: ["read:user:others"] })
          .map((section) => section.id),
      ).toEqual(["users"]);

      expect(
        authorization
          .getAvailableAdminSections({ features: ["update:user:others"] })
          .map((section) => section.id),
      ).toEqual([]);

      expect(
        authorization
          .getAvailableAdminSections({ features: ["read:status:all"] })
          .map((section) => section.id),
      ).toEqual(["status"]);
    });

    test("Com permissões de mais de uma seção, em ordem alfabética", () => {
      expect(
        authorization
          .getAvailableAdminSections({
            features: ["read:status:all", "read:user:others"],
          })
          .map((section) => section.id),
      ).toEqual(["users", "status"]);
    });

    test("Não disponibiliza seções para usuário sem permissões", () => {
      expect(authorization.getAvailableAdminSections({ features: [] })).toEqual(
        [],
      );
    });
  });
});
