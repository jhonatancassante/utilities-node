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

| Variável          | Padrão                  | Descrição                                                                                         |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Origens (separadas por vírgula) autorizadas por CORS. Inclua o domínio do site.                   |
| `MAX_UPLOAD_MB`   | `10`                    | Tamanho máximo do arquivo.                                                                        |
| `MAX_CONCURRENCY` | `1`                     | Conversões simultâneas; acima disso responde `503`. Cada conversão grande usa até ~500 MB de RAM. |

## Rodar localmente

```bash
cd services/markitdown
python -m venv .venv && source .venv/bin/activate   # no Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
pytest
```

No site, defina `NEXT_PUBLIC_MARKITDOWN_API_URL=http://localhost:8000`.

## Publicar no Google Cloud Run (plano gratuito, com teto de gastos)

O Cloud Run tem cota gratuita mensal (no momento: 180.000 vCPU-segundos,
360.000 GiB-segundos e 2 milhões de requisições, calculados com base na região
`us-central1`) e escala a zero quando ninguém usa. Exige uma conta de cobrança
ativa (cartão cadastrado). Confira os valores atuais em
<https://cloud.google.com/run/pricing>.

Medições deste serviço (máquina de 2 núcleos): ~175 MB parado; picos de ~490 MB
ao converter um Excel de 30 mil linhas, um PDF de 150 páginas ou um CSV de
6 MB; ~810 MB com duas conversões grandes ao mesmo tempo. Por isso: 1 GiB de
memória e uma conversão por vez em cada instância.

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
  --cpu 1 --memory 1Gi `
  --concurrency 1 `
  --min-instances 0 --max-instances 1 `
  --timeout 120 `
  --set-env-vars "ALLOWED_ORIGINS=https://SEU-DOMINIO,MAX_CONCURRENCY=1,MAX_UPLOAD_MB=10"
```

**Codespaces / bash** (na raiz do repositório):

```bash
cd services/markitdown
gcloud run deploy markitdown \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --cpu 1 --memory 1Gi \
  --concurrency 1 \
  --min-instances 0 --max-instances 1 \
  --timeout 120 \
  --set-env-vars "ALLOWED_ORIGINS=https://SEU-DOMINIO,MAX_CONCURRENCY=1,MAX_UPLOAD_MB=10"
```

O que cada opção faz:

- `--max-instances 1`: o limite mais importante; mesmo sob abuso nunca roda mais
  de uma instância (pedidos extras esperam ou recebem erro).
- `--min-instances 0`: escala a zero; sem uso, sem consumo.
- `--concurrency 1` e `MAX_CONCURRENCY=1`: uma conversão por vez por instância.
- `--memory 1Gi`: folga sobre o pico medido (~490 MB).
- `ALLOWED_ORIGINS`: domínio(s) exato(s) do site, com `https://`. Para vários,
  use um delimitador alternativo para não confundir as vírgulas:
  `--set-env-vars "^@^ALLOWED_ORIGINS=https://a.com,https://b.com@MAX_CONCURRENCY=1@MAX_UPLOAD_MB=10"`.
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
`NEXT_PUBLIC_MARKITDOWN_API_URL` com a URL do passo 4 (Production e, se quiser,
Preview) e faça um novo deploy (a variável entra no build). Para testar
localmente, ponha a mesma variável no `.env.development`.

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
