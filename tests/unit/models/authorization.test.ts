import { InternalServerError } from "@/infra/errors.ts";
import authorization, {
  findMissingFeatures,
  type PermissionUser,
} from "@/models/authorization.ts";

describe("models/authorization.ts", () => {
  describe(".can()", () => {
    test("Sem usuário", () => {
      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.can(),
      ).toThrow(InternalServerError);
    });

    test("Usuário sem `features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };
      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.can(createdUser),
      ).toThrow(InternalServerError);
    });

    test("Sem informar uma feature válida", () => {
      const createdUser = { features: [] };

      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.can(createdUser),
      ).toThrow(InternalServerError);
    });

    test("Sem as permissões de edição, nenhuma certidão pode ser alterada", () => {
      const user = {
        id: "user-1",
        features: ["read:certificate"],
      } as PermissionUser;

      expect(
        authorization.can(user, "update:certificate", { user_id: "user-1" }),
      ).toBe(false);
      expect(
        authorization.can(user, "update:certificate", { user_id: "user-2" }),
      ).toBe(false);
    });

    test("Sem a feature, nem o próprio personagem é permitido", () => {
      const user = {
        id: "user-1",
        features: ["read:session"],
      } as PermissionUser;

      expect(
        authorization.can(user, "read:character", { user_id: "user-1" }),
      ).toBe(false);
      expect(authorization.can(user, "read:character")).toBe(false);
    });

    test("Usuário sem id nunca é dono de um personagem", () => {
      const user = { features: ["read:character"] };

      expect(
        authorization.can(user, "read:character", { user_id: undefined }),
      ).toBe(false);
    });
  });

  describe(".filterOutput()", () => {
    test("Sem usuário", () => {
      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.filterOutput(),
      ).toThrow(InternalServerError);
    });

    test("Usuário sem `features`", () => {
      const createdUser = {
        username: "UserWithoutFeatures",
      };
      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.filterOutput(createdUser),
      ).toThrow(InternalServerError);
    });

    test("Sem informar uma feature válida", () => {
      const createdUser = { features: [] };

      expect(() =>
        // @ts-expect-error argumentos inválidos de propósito
        authorization.filterOutput(createdUser),
      ).toThrow(InternalServerError);
    });

    test("Com usuário e `feature`, mas sem `resource`", () => {
      const createdUser = {
        features: [],
      };
      expect(() => {
        // @ts-expect-error argumentos inválidos de propósito
        authorization.filterOutput(createdUser, "read:user");
      }).toThrow(InternalServerError);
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

    test("Feature sem regra de saída específica retorna undefined", () => {
      expect(
        authorization.filterOutput(
          { features: ["read:unknown"] },
          // Um nome que não existe, de propósito.
          "read:unknown" as never,
          {},
        ),
      ).toBeUndefined();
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

    test("read:mtg_adventure expõe somente os campos das cartas", () => {
      expect(
        authorization.filterOutput({ features: [] }, "read:mtg_adventure", {
          cards: [{ id: "c1", name: "Ilha", prices: { usd: "1" } }],
          internal: "não deve sair",
        }),
      ).toEqual({ cards: [{ id: "c1", name: "Ilha" }] });
    });
  });

  describe(".findMissingFeatures()", () => {
    // O perfil Administrador geral tem todas as features. A exceção é para o dia
    // em que uma migration esquecer de incluir a nova.
    test("Com feature que o Administrador geral ainda não recebeu", () => {
      const names = ["create:session", "create:something"];
      const features = ["create:session"];

      expect(
        findMissingFeatures(
          { features, role: { level: 99 } } as PermissionUser,
          names,
        ),
      ).toEqual(["create:something"]);
      expect(
        findMissingFeatures(
          { features, role: { level: 100 } } as PermissionUser,
          names,
        ),
      ).toEqual([]);
    });
  });

  describe(".hasAdminAccess()", () => {
    test("Usuário sem features privilegiadas", () => {
      expect(
        authorization.hasAdminAccess({
          features: ["read:user"],
          privileged_features: [],
        } as { privileged_features: string[] }),
      ).toBe(false);
    });

    test("Usuário com qualquer feature privilegiada", () => {
      expect(
        authorization.hasAdminAccess({
          features: ["read:status:all"],
          privileged_features: ["read:status:all"],
        } as { privileged_features: string[] }),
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
