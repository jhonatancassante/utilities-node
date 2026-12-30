# Adicionando uma nova ferramenta

As ferramentas da aplicação seguem uma estrutura comum para manter a navegação, as páginas e os componentes consistentes. O Gerador de QR Code é a implementação de referência.

## Estrutura

Cada ferramenta é registrada em `configs/tools.ts` e possui uma rota própria no App Router. A implementação específica fica isolada em `features/`.

```text
configs/tools.ts                              registro central das ferramentas
components/ToolPage/                          estrutura compartilhada das páginas
components/ui/                                peças do shadcn/ui: botão, campo, diálogo...
app/tools/page.tsx                             catálogo de ferramentas (/tools)
app/tools/<slug>/page.tsx                      página da ferramenta (/tools/<slug>)
features/<slug>/components/                   componentes React da ferramenta
features/<slug>/lib/                           lógica auxiliar independente de React
tests/unit/features/<slug>/                   testes unitários da lógica
```

> O uso de cada ferramenta é contabilizado de forma anônima: `components/ToolPage` já chama `useUsageTracking`, então nada precisa ser feito. Se a página não usar o `ToolPage` (layout próprio), chame `useUsageTracking("tool", "<slug>")` nela; o teste `tests/unit/configs/tools.test.ts` falha para qualquer ferramenta disponível sem registro. Veja "Página inicial e painel de uso" em `docs/architecture.md`.

## 1. Registrar a ferramenta

Inclua ou atualize um item na lista `toolsList`, em `configs/tools.ts`:

```ts
{
  slug: "sample-tool",
  title: "Minha Ferramenta",
  description: "Descrição breve do que a ferramenta faz.",
  icon: Wrench,
  status: TOOL_STATUS.soon,
},
```

O ícone vem do [lucide](https://lucide.dev/icons): `import { Wrench } from "lucide-react"`.

Use `TOOL_STATUS.soon` enquanto a ferramenta não estiver pronta. Quando a página estiver implementada e testada, altere para `TOOL_STATUS.available`. O registro deriva automaticamente o endereço (`href`) a partir de `TOOLS_BASE_PATH` e a propriedade `isAvailable`; não duplique esses valores manualmente. Se a ferramenta for restrita, informe também `requiredFeature`: ela só aparece para quem tem a feature, e a página deve usar `useAccessGate` com `AccessFallback`, como em `app/tools/markitdown/client.tsx`, com o `metadata` no `page.tsx` ao lado. A API usada pela ferramenta precisa conferir a mesma feature.

O registro central alimenta o catálogo em `/tools`, o submenu do cabeçalho, os atalhos e o painel de uso da página inicial e os metadados das páginas de ferramentas.

## 2. Criar a página

Crie `app/tools/<slug>/page.tsx`:

```tsx
import ToolPage from "@/components/ToolPage";
import { getToolBySlug } from "@/configs/tools.ts";
import SampleTool from "@/features/sample-tool/components/SampleTool";

const tool = getToolBySlug("sample-tool")!;

export const metadata = { title: tool.title, description: tool.description };

export default function SampleToolPage() {
  return (
    <ToolPage slug="sample-tool">
      <SampleTool />
    </ToolPage>
  );
}
```

O componente `ToolPage` consulta o registro pelo `slug` e monta o layout com ícone, título e descrição. O `metadata` leva os mesmos textos para a aba do navegador. O componente da ferramenta começa com `"use client"`. A página individual deve permanecer fina, delegando a interface à implementação em `features/<slug>/`.

## 3. Implementar a ferramenta

Organize a implementação dentro de `features/<slug>/`:

- `components/`: componentes React específicos da ferramenta, estilizados com classes do Tailwind CSS.
- `lib/`: funções auxiliares e regras que não dependem de React ou do DOM.
- `tests/unit/features/<slug>/`: testes unitários das funções auxiliares.

Sempre que possível, reutilize:

- `@/components/ui/button` para ações e botões, e as outras peças de `@/components/ui/`. Veja [As peças do shadcn/ui](standards.md#as-peças-do-shadcnui).
- `@/components/ToolPage` para manter o padrão visual e estrutural das páginas.
- `@/components/FileDropzone` para o envio de arquivos por clique ou arrastar e soltar.
- `@/components/FileList` para a lista dos arquivos escolhidos, com o tamanho de cada um.
- `@/components/ToolActions` para a linha de botões no fim da ferramenta, e `@/components/BusyButton` para o botão que mostra que está trabalhando.
- `@/components/FilterSelect` para escolher em uma lista curta, `@/components/FilterCombobox` para uma lista longa, com pesquisa, e `@/components/SwitchField` para ligar e desligar.
- `@/components/TextOutput` para o resultado em texto, com o botão de copiar.
- `showSuccess` e `showError`, de `@/lib/client/feedback.ts`, para avisos de sucesso e erro. O que precisa continuar na tela, como um erro do arquivo enviado ou um serviço fora do ar, usa `@/components/ErrorAlert`.
- `@/components/WarningList` para avisos em destaque amarelo com uma lista rolável de itens, usada quando a operação foi concluída, mas com ressalvas.
- `@/components/HelpToggle` para a caixa informativa "Como funciona?".
- `@/lib/client/files.ts` para `getFormattedTimestamp`, `formatFileSize`, `downloadBlob` (download de arquivos gerados no navegador) e `addPdfFiles` (seleção de arquivos PDF).

Mantenha a lógica independente da interface quando isso facilitar os testes. Bibliotecas que dependem do navegador ou são pesadas devem ser carregadas sob demanda, por `import()`, dentro da função que as utiliza.

Para ferramentas que processam arquivos, avalie executar o processamento no navegador quando isso atender aos requisitos e evitar o envio desnecessário de arquivos ao servidor.

## 4. Testar e disponibilizar

1. Crie testes unitários para as funções de `lib/` em `tests/unit/features/<slug>/`.
2. Execute os testes e as verificações de qualidade do projeto.
3. Confira a rota `/tools/<slug>`, o catálogo e o submenu do cabeçalho.
4. Altere o status para `TOOL_STATUS.available` somente quando a ferramenta estiver pronta para uso.

## Referência: Gerador de QR Code

O Gerador de QR Code demonstra a organização adotada:

- Rota: `app/tools/qr-code/page.tsx`.
- Interface: `features/qr-code/components/QrCodeGenerator/`.
- Componentes auxiliares: `ColorField/` e `QrCard/`.
- Lógica auxiliar: `features/qr-code/lib/url.ts` e `download.ts`.
- Testes: `tests/unit/features/qr-code/lib/`.

A ferramenta valida e normaliza URLs HTTP/HTTPS, permite personalizar as cores do código, do fundo, da borda e do texto, e gera o download de uma imagem PNG. A dependência `html2canvas-pro` é importada dinamicamente, pois a captura do componente depende do DOM do navegador.

## Referência: Divisor de PDF

O Divisor de PDF demonstra uma ferramenta que processa arquivos no navegador:

- Rota: `app/tools/pdf-splitter/page.tsx`.
- Interface: `features/pdf-splitter/components/PdfSplitter/`.
- Lógica auxiliar: `features/pdf-splitter/lib/pdf.ts`.
- Testes: `tests/unit/features/pdf-splitter/lib/`.

A ferramenta extrai um intervalo de páginas de um ou mais PDFs: com um arquivo, o resultado é um PDF; com vários, um ZIP. Arquivos com menos páginas que o intervalo pedido não geram erro: são extraídos da página inicial até a última e listados em um aviso; arquivos que não chegam à página inicial são ignorados e também listados. Só há erro quando nenhum arquivo tem a página inicial. As bibliotecas `pdf-lib` e `jszip` são importadas dinamicamente. As funções de `lib/pdf.ts` retornam objetos `{ ok, ... }` para situações esperadas (intervalo inválido, arquivo que não é PDF, nenhum arquivo com a página inicial), de modo que a interface exiba a mensagem sem depender de exceções.

## Referência: Conversor de CSV para JSON

O Conversor de CSV para JSON interpreta arquivos CSV e permite escolher quais dados entram no resultado:

- Rota: `app/tools/csv-to-json/page.tsx`.
- Interface: `features/csv-to-json/components/CsvToJson/`.
- Lógica auxiliar: `features/csv-to-json/lib/csv.ts`.
- Testes: `tests/unit/features/csv-to-json/lib/csv.test.ts`.

A ferramenta permite escolher entre ISO-8859-1 / Latin1 e UTF-8, detectar automaticamente o delimitador ou selecionar ponto e vírgula, vírgula ou tabulação, e indicar a linha que contém o cabeçalho. Cabeçalhos repetidos recebem sufixos para preservar todas as colunas. O usuário seleciona as colunas desejadas e pode copiar ou baixar o JSON gerado. O processamento do arquivo é realizado inteiramente no navegador.

## Referência: Conversor de Arquivos para Markdown

Esta ferramenta é a única que envia o arquivo a um servidor: o MarkItDown da Microsoft é uma biblioteca Python, então a conversão roda em um serviço separado.

- Rota: `app/tools/markitdown/page.tsx`.
- Interface: `features/markitdown/components/MarkItDown/`.
- Cliente do serviço: `features/markitdown/lib/markitdown-client.ts` (envio do arquivo, leitura de `/health`, tratamento de erros).
- Serviço Python (FastAPI): `services/markitdown/`, com `Dockerfile`, testes em `pytest` e `README.md` próprio.
- Testes: `tests/unit/features/markitdown/lib/` (Jest) e `services/markitdown/tests/` (pytest, executado no job `markitdown` do CI).

O endereço do serviço vem de `NEXT_PUBLIC_MARKITDOWN_API_URL`; sem ele, a página mostra um aviso em vez do envio. As extensões aceitas (texto, documentos e planilhas; sem OCR, áudio ou vídeo) vêm da rota de cota e alimentam o seletor de arquivos.

**Acesso restrito e cota mensal.** A ferramenta só aparece e só abre para quem tem a feature `create:markdown_conversion` (`requiredFeature` em `configs/tools.ts`, `useAccessGate` na página); a feature não é concedida a ninguém automaticamente, então é preciso liberá-la em Admin > Usuários. Como o serviço no Cloud Run é público, a restrição precisa valer nele também: antes de enviar, o navegador pede um **tíquete** em `POST /api/v1/markitdown/tickets`, que confere a feature, valida o arquivo (até 100 MB), reserva o tamanho na **cota mensal global** (`MARKITDOWN_MONTHLY_QUOTA_MB`, padrão 800 MB, calculada sobre a franquia gratuita de 1 GiB de saída de rede do Cloud Run) e devolve um tíquete assinado com `MARKITDOWN_SIGNING_SECRET`. O serviço só aceita o arquivo com um tíquete válido, de uso único. A cota fica na tabela `markitdown_monthly_usage` (uma linha por mês, no fuso de São Paulo), então renova sozinha no dia 1º, sem tarefa agendada; a página consulta `GET /api/v1/markitdown/quota` a cada visita e bloqueia o envio quando a cota acaba. A reserva é feita ao emitir o tíquete e não é devolvida se a conversão falhar (escolha conservadora). Código: `configs/markitdown.ts`, `lib/server/markitdown-ticket.ts` e `models/markitdown.ts`.

## Referência: Unificador de PDF

O Unificador de PDF combina dois ou mais arquivos em um único documento:

- Rota: `app/tools/pdf-merger/page.tsx`.
- Interface: `features/pdf-merger/components/PdfMerger/`.
- Lógica auxiliar: `features/pdf-merger/lib/pdf.ts`.
- Testes: `tests/unit/features/pdf-merger/lib/`.

Os arquivos são ordenados alfabeticamente com comparação numérica natural (por exemplo, `arquivo2.pdf` antes de `arquivo10.pdf`). Por padrão, cada PDF com quantidade ímpar de páginas recebe uma página em branco ao final, usando as dimensões da última página daquele arquivo. A opção pode ser desativada antes da unificação. A dependência `pdf-lib` é importada sob demanda e todo o processamento ocorre no navegador.

## Referência: Conversor de JSON para CSV

O Conversor de JSON para CSV migra o utilitário legado para a aplicação:

- Rota: `app/tools/json-to-csv/page.tsx`.
- Interface: `features/json-to-csv/components/JsonToCsv/`.
- Lógica auxiliar: `features/json-to-csv/lib/json.ts`.
- Testes: `tests/unit/features/json-to-csv/lib/json.test.ts`.

A lógica normaliza listas de objetos, listas de valores simples, objetos únicos e objetos que possuem uma única propriedade array. As colunas são coletadas na ordem da primeira ocorrência; valores nulos ou ausentes geram células vazias, enquanto objetos e listas são serializados como JSON dentro da célula. Papa Parse gera o CSV com o delimitador escolhido. O download oferece UTF-8 com BOM, UTF-8 puro ou ISO-8859-1, substituindo por `?` os caracteres que não existem nessa codificação. Todo o processamento ocorre no navegador.

## Referência: Conversor de TXT para CSV

O Conversor de TXT para CSV transforma relatórios com colunas de largura fixa em arquivos CSV:

- Rota: `app/tools/txt-to-csv/page.tsx`.
- Interface: `features/txt-to-csv/components/TxtToCsv/`.
- Lógica auxiliar: `features/txt-to-csv/lib/txt.ts`.
- Testes: `tests/unit/features/txt-to-csv/lib/txt.test.ts`.

A lógica identifica o cabeçalho na primeira ou na segunda linha, considera os espaços entre os nomes para determinar as posições das colunas e fatia as linhas de dados usando essas posições. A leitura tenta UTF-8 e utiliza Windows-1252 quando os bytes não formam UTF-8 válido. A interface permite configurar o separador, o BOM UTF-8, a remoção da hora em datas e a conversão da vírgula decimal para ponto. A prévia exibe as primeiras 15 linhas e alerta sobre possíveis desalinhamentos. O arquivo é processado inteiramente no navegador.

## Referência: Testador de CPF

O Testador de CPF valida um número, calcula os dígitos verificadores corretos e procura variações válidas por substituição de um único dígito:

- Rota: `app/tools/cpf-tester/page.tsx`.
- Interface: `features/cpf-tester/components/CpfTester/`.
- Lógica auxiliar: `features/cpf-tester/lib/cpf.ts`.
- Testes: `tests/unit/features/cpf-tester/lib/cpf.test.ts`.

A lógica é independente do React e cobre a máscara de CPF, o cálculo módulo 11, a rejeição de sequências com todos os dígitos iguais e a geração de resultados únicos. A interface sinaliza a validade durante a digitação, apresenta os dígitos verificadores calculados e lista as combinações válidas, indicando a posição alterada. O processamento ocorre inteiramente no navegador.

## Referência: Gerador de AR e Etiquetas

O Gerador de AR e Etiquetas migra o utilitário legado para a aplicação:

- Rota: `app/tools/ar-generator/page.tsx`.
- Interface: `features/ar-generator/components/ArGenerator/`.
- Lógica de PDF: `features/ar-generator/lib/pdf.ts`.
- Testes: `tests/unit/features/ar-generator/lib/pdf.test.ts`.

A interface mantém cadastros separados para destinatário e remetente. O CEP é consultado pelo ViaCEP e as listas de UFs e municípios são obtidas da API do IBGE. Cada destinatário guarda uma cópia dos dados do remetente no momento da inclusão, para que alterações posteriores não modifiquem registros já cadastrados.

A geração utiliza `pdf-lib` no navegador. O documento mantém dois ARs por página A4 (140 × 94 mm) e organiza as etiquetas em duas colunas e quatro linhas, com células espaçadas em 98 × 47 mm. Cada etiqueta desenhada mede 96 × 45 mm e inclui código de barras Code 128 no conjunto C para CEPs numéricos. O logo GIF dos Correios é convertido em PNG no navegador antes de ser incorporado ao PDF. A observação aceita até 90 letras: quebra em linhas no AR e na etiqueta e só diminui a letra se não couber no campo.

Como a ferramenta produz material destinado à impressão física, além dos testes automatizados é necessário conferir o PDF em escala real, especialmente alinhamento, margens, legibilidade e compatibilidade com as folhas de etiquetas utilizadas.

## Referência: Certidão de Valor Venal

A Certidão de Valor Venal calcula o valor no servidor e grava a certidão no banco:

- Rotas: `app/tools/certificates/page.tsx`, `new/page.tsx` e `[id]/page.tsx`.
- Interface: `components/CertificateEditor/`.
- Cálculo: `features/certificates/services/`.
- Persistência: `models/certificate.ts` e `app/api/v1/certificates`.
- PDF: `lib/client/generate-certificate-pdf.ts`, gerado no navegador.

Exige `read:certificate`; emitir, alterar e excluir exigem as features próprias. O layout é próprio e a listagem chama `useUsageTracking` diretamente.
