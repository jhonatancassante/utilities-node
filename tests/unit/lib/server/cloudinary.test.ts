import { jest } from "@jest/globals";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

import { ValidationError } from "@/infra/errors.ts";
import {
  deleteProfilePhoto,
  uploadProfilePhoto,
} from "@/lib/server/cloudinary.ts";

const originalEnv = process.env;

beforeEach(() => {
  process.env = {
    ...originalEnv,
    CLOUDINARY_CLOUD_NAME: "nuvem",
    CLOUDINARY_API_KEY: "chave" + "-de-" + "teste",
    CLOUDINARY_API_SECRET: "segredo" + "-de-" + "teste",
    CLOUDINARY_PROFILE_PHOTOS_FOLDER: "fotos/teste",
  };
});

afterEach(() => {
  process.env = originalEnv;
  jest.restoreAllMocks();
});

// Cabeçalho de um PNG: assinatura, bloco IHDR e dimensões.
function createPng(width: number, height: number, extra = "") {
  const header = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(header);
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  return Buffer.concat([header, Buffer.from(extra)]);
}

const toDataUrl = (buffer: Buffer, type = "image/png") =>
  `data:${type};base64,${buffer.toString("base64")}`;

describe("lib/server/cloudinary.ts", () => {
  describe(".uploadProfilePhoto()", () => {
    test("Com imagem válida, grava na pasta e no id do usuário", async () => {
      const uploadSpy = jest
        .spyOn(cloudinary.uploader, "upload")
        .mockResolvedValue({ version: 7 } as UploadApiResponse);

      const photo = await uploadProfilePhoto(
        toDataUrl(createPng(128, 2048)),
        "user-1",
      );

      expect(uploadSpy.mock.calls[0]![1]).toMatchObject({
        public_id: "fotos/teste/user-1",
        overwrite: true,
      });
      expect(photo.publicId).toBe("fotos/teste/user-1");
      expect(photo.url).toMatch(/^https:.*\/v7\/fotos\/teste\/user-1$/);
    });

    test.each([
      ["valor que não é texto", 42, "A imagem de perfil é inválida."],
      [
        "tipo não permitido",
        toDataUrl(createPng(128, 128), "image/svg+xml"),
        "O formato da imagem não é permitido.",
      ],
      [
        "conteúdo diferente do tipo declarado",
        toDataUrl(createPng(128, 128), "image/jpeg"),
        "O arquivo não é um JPEG válido.",
      ],
      [
        "imagem animada",
        toDataUrl(createPng(128, 128, "acTL")),
        "Imagens animadas não são permitidas.",
      ],
      [
        "largura abaixo do mínimo",
        toDataUrl(createPng(127, 128)),
        "As dimensões da imagem não são permitidas.",
      ],
      [
        "altura acima do máximo",
        toDataUrl(createPng(128, 2049)),
        "As dimensões da imagem não são permitidas.",
      ],
      [
        "mais de 2 MB",
        toDataUrl(createPng(128, 128, "x".repeat(2 * 1024 * 1024))),
        "O tamanho da imagem não é permitido.",
      ],
    ])("Com %s, rejeita sem enviar", async (_, dataUrl, message) => {
      const uploadSpy = jest.spyOn(cloudinary.uploader, "upload");

      const error = await uploadProfilePhoto(dataUrl, "user-1").catch((e) => e);

      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe(message);
      expect(uploadSpy).not.toHaveBeenCalled();
    });
  });

  describe(".deleteProfilePhoto()", () => {
    test("Com imagem de outra pasta, rejeita sem excluir", async () => {
      const destroySpy = jest.spyOn(cloudinary.uploader, "destroy");

      await expect(deleteProfilePhoto("outra/user-1")).rejects.toThrow(
        ValidationError,
      );
      expect(destroySpy).not.toHaveBeenCalled();
    });

    test("Com imagem que já não existe, conclui sem erro", async () => {
      jest
        .spyOn(cloudinary.uploader, "destroy")
        .mockResolvedValue({ result: "not found" });

      await expect(
        deleteProfilePhoto("fotos/teste/user-1"),
      ).resolves.toBeUndefined();
    });

    test("Com exclusão não confirmada", async () => {
      jest
        .spyOn(cloudinary.uploader, "destroy")
        .mockResolvedValue({ result: "error" });

      await expect(deleteProfilePhoto("fotos/teste/user-1")).rejects.toThrow(
        "Não foi possível remover a imagem de perfil do Cloudinary.",
      );
    });
  });
});
