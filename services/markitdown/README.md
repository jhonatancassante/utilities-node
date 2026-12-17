# Serviço MarkItDown

Pequeno serviço HTTP (FastAPI) que converte arquivos de texto, documentos e
planilhas em Markdown com o [MarkItDown](https://github.com/microsoft/markitdown)
da Microsoft. Ele existe porque o site é Node.js e o MarkItDown é Python: a
página `/tools/markitdown` envia o arquivo para este serviço e mostra o
Markdown devolvido.

**Escopo:** PDF, Word, Excel (`.xlsx` e `.xls`), PowerPoint, HTML, CSV, JSON,
XML, EPUB, e-mails do Outlook (`.msg`), notebooks, TXT/Markdown e ZIP. Não há
OCR, áudio, vídeo nem imagens: isso exigiria `ffmpeg`/`exiftool` ou um modelo
de visão pago. Nada sai do servidor para terceiros e não há custo por uso.

## Rotas

- `GET /health` → `{ status, markitdownVersion, maxUploadMb, extensions }`. O
  site usa `extensions` para filtrar o seletor de arquivos.
- `POST /convert` (multipart: `file`) → `{ filename, title, markdown }`.
  Erros: `400` (arquivo vazio), `413` (acima do limite), `422` (formato não
  suportado ou arquivo ilegível), `503` (servidor ocupado).

## Variáveis de ambiente

| Variável          | Padrão                  | Descrição                                                                       |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Origens (separadas por vírgula) autorizadas por CORS. Inclua o domínio do site. |
| `MAX_UPLOAD_MB`   | `25`                    | Tamanho máximo do arquivo.                                                      |
| `MAX_CONCURRENCY` | `2`                     | Conversões simultâneas; acima disso responde `503`.                             |

## Rodar localmente

```bash
cd services/markitdown
python -m venv .venv && source .venv/bin/activate   # no Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
pytest
```

No site, defina `NEXT_PUBLIC_MARKITDOWN_API_URL=http://localhost:8000`.

## Publicar

Use o `Dockerfile` em qualquer hospedagem de contêineres (Cloud Run, Fly.io,
Render, Railway). Depois defina `NEXT_PUBLIC_MARKITDOWN_API_URL` no site e
`ALLOWED_ORIGINS` no serviço.

Como não há `ffmpeg`, `exiftool` nem OCR, as dependências ficaram menores
(cerca de 270 MB instaladas), então publicar como função Python da própria
Vercel passou a ser viável, dentro do limite de 500 MB. Ainda assim, o corpo
de requisição lá é limitado a 4,5 MB, o que restringe o tamanho dos arquivos;
por isso o contêiner continua sendo a opção recomendada.
