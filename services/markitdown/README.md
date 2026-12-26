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

**PDFs em colunas:** o MarkItDown lê o PDF linha por linha, o que mistura
colunas lado a lado. Antes dele, `app/pdf_columns.py` detecta colunas de texto
corrido (vão vertical em branco com pelo menos 6 linhas de 4+ palavras de cada
lado) e lê uma coluna inteira por vez. Tabelas e formulários não são
divididos, e PDFs sem colunas seguem direto para o MarkItDown. É uma
heurística: layouts muito irregulares (colunas de alturas ou fluxos
diferentes, texto sobre imagens) podem sair fora de ordem.

## Rotas

- `GET /health` → `{ status, markitdownVersion, maxUploadMb, extensions }`
  (público).
- `POST /convert` (multipart: `file`, cabeçalho `Authorization: Bearer
<tíquete>`) → `{ filename, title, markdown }`.
  Erros: `400` (arquivo vazio), `401` (sem tíquete, inválido, expirado ou já
  usado), `403` (extensão diferente da autorizada), `413` (acima do limite do
  tíquete), `422` (formato não suportado, arquivo ilegível ou grande/complexo
  demais), `500` (falha inesperada na conversão), `503` (servidor ocupado).

### Tíquete de envio

O serviço **não** tem login: quem autoriza é o site. Para converter, o
navegador pede um tíquete ao site (`POST /api/v1/markitdown/tickets`), que
confere a permissão do usuário e reserva a cota mensal. O tíquete é assinado
com HMAC-SHA256 (segredo `MARKITDOWN_SIGNING_SECRET`, igual nos dois lados) e
leva o tamanho máximo, a extensão e a validade (10 minutos). O serviço:

- recusa (`401`) o envio sem tíquete válido **antes** de receber o arquivo;
- recusa (`413`) quando o `Content-Length` já passa do tamanho reservado;
- aceita cada tíquete uma única vez por instância;
- sobe só se o segredo tiver 32+ caracteres (ou com `ALLOW_ANONYMOUS=true`, que
  é só para desenvolvimento local).

## Variáveis de ambiente

| Variável                    | Padrão                  | Descrição                                                                       |
| --------------------------- | ----------------------- | ------------------------------------------------------------------------------- |
| `ALLOWED_ORIGINS`           | `http://localhost:3000` | Origens (separadas por vírgula) autorizadas por CORS. Inclua o domínio do site. |
| `MAX_UPLOAD_MB`             | `100`                   | Tamanho máximo do arquivo (igual a `MAX_FILE_MB` em `configs/markitdown.js`).   |
| `MAX_CONCURRENCY`           | `1`                     | Conversões simultâneas; acima disso responde `503`.                             |
| `MARKITDOWN_SIGNING_SECRET` | (obrigatória)           | Segredo (32+ caracteres) para conferir os tíquetes; o mesmo valor do site.      |
| `ALLOW_ANONYMOUS`           | (vazio)                 | `true` aceita envios sem tíquete. **Só para desenvolvimento local.**            |

## Rodar localmente

```bash
cd services/markitdown
python -m venv .venv && source .venv/bin/activate   # no Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
ALLOW_ANONYMOUS=true hypercorn "app.main:create_app()" --reload --bind 127.0.0.1:8000
pytest
```

No PowerShell: `$env:ALLOW_ANONYMOUS="true"; hypercorn "app.main:create_app()" --reload --bind 127.0.0.1:8000`.

No site, defina `NEXT_PUBLIC_MARKITDOWN_API_URL=http://localhost:8000` e, para
testar o fluxo completo com tíquetes, use o mesmo `MARKITDOWN_SIGNING_SECRET`
nos dois lados (sem `ALLOW_ANONYMOUS`).

## Publicar no Google Cloud Run (plano gratuito, com teto de gastos)

O Cloud Run tem cota gratuita mensal (no momento: 180.000 vCPU-segundos,
360.000 GiB-segundos e 2 milhões de requisições, calculados com base na região
`us-central1`) e escala a zero quando ninguém usa. Exige uma conta de cobrança
ativa (cartão cadastrado). Confira os valores atuais em
<https://cloud.google.com/run/pricing>.

Medições deste serviço (máquina de 2 núcleos): ~175 MB parado; picos de ~490 MB
ao converter um Excel de 30 mil linhas, um PDF de 150 páginas ou um CSV de
6 MB; ~810 MB com duas conversões grandes ao mesmo tempo. Com o limite de
100 MB por arquivo, um TXT de 99 MiB converteu em ~6 s e um CSV de 59 MB em
~10 s, com pico de ~1,3 GB de memória. Por isso: **2 GiB** de memória e uma
conversão por vez em cada instância. No Cloud Run o disco temporário fica na
memória, então o arquivo enviado também conta nesses 2 GiB.

### Limites do Google Cloud que importam aqui

Conferidos na documentação do Cloud Run em dezembro de 2026; confirme os
valores atuais antes de publicar.

- **Tamanho da requisição:** 32 MiB com HTTP/1. Sem limite com **HTTP/2 de ponta
  a ponta** (`--use-http2`), o que exige que o contêiner entenda HTTP/2 sem TLS
  (h2c). Por isso o serviço usa Hypercorn. Sem essa opção, arquivos acima de
  32 MiB falham.
- **Tempo da requisição:** até 60 minutos (usamos 15).
- **Cota gratuita mensal:** 180.000 vCPU-s, 360.000 GiB-s e 2 milhões de
  requisições. Nas medições acima, 800 MB de arquivos gastam poucos minutos de
  CPU, bem abaixo disso. PDFs são os mais lentos, mas o MarkItDown já limita o
  texto extraído (2 milhões de caracteres por PDF).
- **Saída de rede:** só **1 GiB/mês** é gratuito na América do Norte (região
  `us-central1`); o Markdown devolvido ao navegador conta. É o limite gratuito
  mais fácil de estourar, e por isso a cota mensal do site (`MARKITDOWN_MONTHLY_QUOTA_MB`,
  padrão 800 MB) é calculada sobre ele. Fora da América do Norte não há essa
  franquia.

Os comandos abaixo valem para o **PowerShell (Windows)** e para o **terminal
Linux/Codespaces (bash)**; só mudam a continuação de linha (`` ` `` no
PowerShell, `\` no bash) e a forma de guardar a URL.

### 1. Ferramenta `gcloud`

- **Windows:** instale o [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)
  e abra um novo PowerShell.
- **Codespaces/Linux:** verifique com `gcloud --version`. Se não existir:

  ```bash
  curl -sSL https://sdk.cloud.google.com | bash -s -- --disable-prompts
  exec -l $SHELL
  ```

Entre na conta:

- **PowerShell:** `gcloud auth login`
- **Codespaces:** `gcloud auth login --no-launch-browser` (abra o link que
  aparece, autorize e cole o código de volta no terminal).

### 2. Projeto e cobrança

No [console](https://console.cloud.google.com), crie um projeto só para isso
(por exemplo `utilities-markitdown`) e, em Faturamento, vincule a conta de
cobrança a ele. Depois:

```bash
gcloud config set project SEU-PROJETO
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

(Igual nos dois terminais.)

### 3. Publicar

**PowerShell** (na raiz do repositório):

```powershell
cd services\markitdown
gcloud run deploy markitdown `
  --source . `
  --region us-central1 `
  --allow-unauthenticated `
  --use-http2 `
  --cpu 1 --memory 2Gi `
  --concurrency 1 `
  --min-instances 0 --max-instances 1 `
  --timeout 900 `
  --set-env-vars "ALLOWED_ORIGINS=https://SEU-DOMINIO,MAX_CONCURRENCY=1,MAX_UPLOAD_MB=100,MARKITDOWN_SIGNING_SECRET=SEU_SEGREDO"
```

**Codespaces / bash** (na raiz do repositório):

```bash
cd services/markitdown
gcloud run deploy markitdown \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --use-http2 \
  --cpu 1 --memory 2Gi \
  --concurrency 1 \
  --min-instances 0 --max-instances 1 \
  --timeout 900 \
  --set-env-vars "ALLOWED_ORIGINS=https://SEU-DOMINIO,MAX_CONCURRENCY=1,MAX_UPLOAD_MB=100,MARKITDOWN_SIGNING_SECRET=SEU_SEGREDO"
```

Troque `SEU_SEGREDO` pelo mesmo valor configurado no site, com 32 caracteres ou mais.

O que cada opção faz:

- `--max-instances 1`: o limite mais importante; mesmo sob abuso nunca roda mais
  de uma instância (pedidos extras esperam ou recebem erro).
- `--min-instances 0`: escala a zero; sem uso, sem consumo.
- `--concurrency 1` e `MAX_CONCURRENCY=1`: uma conversão por vez por instância.
- `--use-http2`: HTTP/2 de ponta a ponta; sem ele o Cloud Run recusa corpos
  acima de 32 MiB.
- `--memory 2Gi` e `--timeout 900`: folga para arquivos de até 100 MB (pico
  medido de ~1,3 GB) e conversões demoradas.
- `MARKITDOWN_SIGNING_SECRET`: gere com
  `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
  e use o **mesmo valor** na Vercel (`MARKITDOWN_SIGNING_SECRET`). Quem tiver
  o segredo consegue emitir tíquetes; guarde como senha. Para não deixá-lo na
  linha de comando, use o Secret Manager (`--set-secrets`).
- `ALLOWED_ORIGINS`: domínio(s) exato(s) do site, com `https://`. Para vários,
  use um delimitador alternativo para não confundir as vírgulas:
  `--set-env-vars "^@^ALLOWED_ORIGINS=https://a.com,https://b.com@MAX_CONCURRENCY=1@MAX_UPLOAD_MB=100@MARKITDOWN_SIGNING_SECRET=SEGREDO"`.
  URLs de preview da Vercel mudam a cada deploy e não passam pelo CORS.

Se a `gcloud` perguntar sobre criar um repositório no Artifact Registry,
responda que sim.

### 4. Testar

**PowerShell:**

```powershell
$url = gcloud run services describe markitdown --region us-central1 --format "value(status.url)"
curl.exe "$url/health"
```

**bash:**

```bash
url=$(gcloud run services describe markitdown --region us-central1 --format 'value(status.url)')
curl "$url/health"
```

A resposta deve ter `"status":"ok"`.

### 5. Ligar o site

Na Vercel: projeto > Settings > Environment Variables. Crie
`NEXT_PUBLIC_MARKITDOWN_API_URL` com a URL do passo 4 e
`MARKITDOWN_SIGNING_SECRET` com o mesmo segredo usado no Cloud Run (Production
e, se quiser, Preview); opcionalmente `MARKITDOWN_MONTHLY_QUOTA_MB` (padrão
800). Faça um novo deploy (a URL entra no build). Para testar localmente, ponha
as mesmas variáveis no `.env.development`. Depois, em Admin > Usuários, dê a
feature **Converter arquivos para Markdown** a quem pode usar a ferramenta.

### 6. Teto de gastos (para dar erro em vez de cobrar)

No console: Faturamento > Orçamentos e alertas > Criar orçamento > **Aplicação
de limite de gastos** (spend cap), escolha o projeto e o serviço **Cloud Run**
e defina um valor baixo (por exemplo US$ 1). Quando o custo estimado chega ao
valor, o uso novo do serviço é pausado até o fim do mês (o limite é retirado
automaticamente no mês seguinte) e a página mostrará erro de conversão.

Pontos de atenção:

- Não é instantâneo: pedidos em andamento terminam e ainda geram custo; a
  contagem usa custos estimados. O Google recomenda um valor um pouco abaixo do
  que você aceita pagar, e você continua responsável por excedentes.
- Cobre apenas o Cloud Run. Crie também um orçamento só de alertas para o
  projeto inteiro (armazenamento da imagem e builds não entram no teto).
- O cálculo ignora créditos e descontos; como a cota gratuita é um desconto, o
  teto pode disparar antes de a cota gratuita acabar. Se pausar cedo demais,
  aumente o valor aos poucos.

### 7. Atualizar e manter

Para publicar uma nova versão, repita o passo 3 (as opções ficam lembradas; basta
`gcloud run deploy markitdown --source . --region us-central1`). Apague de vez
em quando imagens antigas do Artifact Registry, pois cada deploy cria uma.

### Outras hospedagens

O `Dockerfile` serve para qualquer plataforma de contêineres (Render, Railway
etc.), que costumam dar menos memória no plano grátis (512 MB), insuficiente
para arquivos grandes.

Publicar como função Python da própria Vercel é possível em tamanho (cerca de
270 MB instalados, contra o limite de 500 MB), mas o corpo de requisição de
4,5 MB restringe os arquivos.
