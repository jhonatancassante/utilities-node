import fs from "node:fs";

// As criadas até esta têm números digitados à mão e, já aplicadas, não podem mudar.
const LAST_TYPED_BY_HAND = "1798400360000_add-unique-name-to-positions.js";

const files = fs
  .readdirSync("infra/migrations")
  .sort()
  .filter((file) => file > LAST_TYPED_BY_HAND);
const timestamps = files.map((file) => Number(file.split("_")[0]));

// `npm run migrations:create` põe a data e a hora no nome. Falhou? Apague o
// arquivo e crie de novo pelo comando.
describe("infra/migrations", () => {
  describe("Nome dos arquivos", () => {
    test.each(files)("Com data, hora e nome em %s", (file) => {
      expect(file).toMatch(/^\d{13}_[a-z0-9]+(-[a-z0-9]+)*\.(js|ts)$/);
    });

    // Um horário real cai em 000 uma vez a cada mil: nesse caso, crie de novo.
    test("Com os milissegundos do momento em que foi criado", () => {
      expect(files.filter((file, i) => timestamps[i]! % 1000 === 0)).toEqual(
        [],
      );
    });

    test("Sem números em sequência, copiados da migration anterior", () => {
      // O comando leva bem mais que isto para rodar duas vezes.
      const minimumGapInMilliseconds = 20;

      expect(
        files.filter(
          (file, i) =>
            i > 0 &&
            timestamps[i]! - timestamps[i - 1]! < minimumGapInMilliseconds,
        ),
      ).toEqual([]);
    });
  });
});
