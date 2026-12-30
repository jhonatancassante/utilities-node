"use client";

import { useMemo, useRef, useState } from "react";
import { Download, Trash2, TriangleAlert } from "lucide-react";

import ErrorAlert from "@/components/ErrorAlert";
import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import FilterSelect from "@/components/FilterSelect";
import HelpToggle from "@/components/HelpToggle";
import SwitchField from "@/components/SwitchField";
import ToolActions from "@/components/ToolActions";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useLatestRequest from "@/hooks/use-latest-request.ts";
import { downloadBlob } from "@/lib/client/files.ts";
import {
  decodeBuffer,
  formatValue,
  parseFixedWidth,
  toCsv,
  type FixedWidthReport,
} from "@/features/txt-to-csv/lib/txt.ts";

const SEPARATORS = [
  { value: ";", label: "Ponto e vírgula (;) — Excel pt-BR" },
  { value: ",", label: "Vírgula (,)" },
  { value: "tab", label: "Tabulação" },
];
const DEFAULT_LABEL = "Clique ou arraste o arquivo TXT aqui";
const PREVIEW_ROWS = 15;

function TxtToCsv() {
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<FixedWidthReport | null>(null);
  const [encoding, setEncoding] = useState("");
  const [separator, setSeparator] = useState(";");
  const [includeBom, setIncludeBom] = useState(true);
  const [dateOnly, setDateOnly] = useState(true);
  const [decimalDot, setDecimalDot] = useState(false);
  const [fileError, setFileError] = useState("");
  const startReading = useLatestRequest();

  const generatedCsv = useMemo(() => {
    if (!parsed) {
      return "";
    }

    return toCsv(parsed.headers, parsed.rows, {
      separator: separator === "tab" ? "\t" : separator,
      dateOnly,
      decimalDot,
    });
  }, [parsed, separator, dateOnly, decimalDot]);

  async function handleFiles(files: File[]) {
    const file = files[0];

    if (!file) {
      return;
    }

    const isLatest = startReading();

    if (
      !file.name.toLowerCase().endsWith(".txt") &&
      file.type !== "text/plain"
    ) {
      setParsed(null);
      setCurrentFile(null);
      setFileError("Selecione apenas arquivos com a extensão .txt.");
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      if (!isLatest()) {
        return;
      }

      const decoded = decodeBuffer(buffer);
      const result = parseFixedWidth(decoded.text);

      setCurrentFile(file);
      setEncoding(decoded.encoding);
      setParsed(result);
      setFileError("");
    } catch (error) {
      if (!isLatest()) {
        return;
      }

      setParsed(null);
      setCurrentFile(null);
      setFileError(
        error instanceof Error
          ? error.message
          : "Não foi possível ler o arquivo. Tente novamente.",
      );
    }
  }

  function handleDownload() {
    if (!parsed || !generatedCsv) {
      return;
    }

    const content = (includeBom ? "\uFEFF" : "") + generatedCsv;
    const blob = new Blob([content], {
      type: "text/csv;charset=utf-8",
    });
    const baseName = currentFile?.name.replace(/\.[^.]+$/, "") || "relatorio";

    downloadBlob(blob, `${baseName}.csv`);
  }

  function handleClear() {
    startReading();
    setCurrentFile(null);
    setParsed(null);
    setEncoding("");
    setFileError("");
    dropzoneRef.current?.focus();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> envie um relatório <strong>.txt</strong>{" "}
        com colunas de largura fixa. A primeira linha pode conter apenas um
        título (por exemplo, <em>REFISNO Relatório</em>) ou já trazer os nomes
        das colunas. Quando houver título, o cabeçalho deve estar na segunda
        linha. O arquivo é processado inteiramente no navegador.
      </HelpToggle>

      <FileDropzone
        ref={dropzoneRef}
        label={DEFAULT_LABEL}
        ariaLabel="Clique ou arraste um arquivo TXT para enviar"
        accept=".txt,text/plain"
        onFiles={handleFiles}
      />
      <FileList files={currentFile ? [currentFile] : []} />

      {fileError && <ErrorAlert className="mt-4">{fileError}</ErrorAlert>}

      <section
        className="mt-6 grid gap-6 border-t pt-6"
        aria-label="Configurações do CSV"
      >
        <FilterSelect
          label="Separador do CSV"
          options={SEPARATORS}
          value={separator}
          onChange={setSeparator}
        />
        <FieldSet className="gap-3">
          <FieldLegend variant="label" className="font-semibold">
            Opções de conversão
          </FieldLegend>
          <SwitchField
            label="Incluir BOM UTF-8 (acentos corretos no Excel)"
            checked={includeBom}
            onChange={setIncludeBom}
          />
          <SwitchField
            label="Exibir só a data, sem a hora (26/10/2026 00:00:00 → 26/10/2026)"
            checked={dateOnly}
            onChange={setDateOnly}
          />
          <SwitchField
            label="Trocar vírgula decimal por ponto (1234,56 → 1234.56)"
            checked={decimalDot}
            onChange={setDecimalDot}
          />
        </FieldSet>
      </section>

      {parsed && (
        <section className="mt-6" aria-label="Resultado da conversão">
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
            {parsed.rows.length} linhas de dados · {parsed.headers.length}{" "}
            colunas · codificação {encoding}
            {parsed.title ? ` · título ignorado: "${parsed.title}"` : ""}
            {" · "}cabeçalho na linha {parsed.headerLineNumber}
          </p>

          {parsed.misaligned > 0 && (
            <Alert variant="warning" className="mb-3">
              <TriangleAlert />
              <AlertTitle>
                {parsed.misaligned} linha(s) têm texto cruzando o limite de uma
                coluna. Confira a prévia: o arquivo pode não ser de largura fixa
                exata.
              </AlertTitle>
            </Alert>
          )}

          {/* A caixa de fora é a que rola, para o teclado também conseguir. */}
          <div
            className="max-h-105 overflow-auto rounded-lg border *:data-[slot=table-container]:overflow-visible"
            role="region"
            aria-label="Prévia do arquivo convertido"
            tabIndex={0}
          >
            <Table className="font-mono text-xs">
              <TableCaption className="mt-0 border-t py-2 font-sans">
                Prévia das primeiras {PREVIEW_ROWS} linhas.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  {parsed.headers.map((header, index) => (
                    <TableHead key={index}>{header}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsed.rows.slice(0, PREVIEW_ROWS).map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {parsed.headers.map((_, index) => (
                      <TableCell key={index}>
                        {formatValue(row[index]!, { dateOnly, decimalDot })}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ToolActions>
            <Button onClick={handleDownload} disabled={!generatedCsv}>
              <Download />
              Baixar CSV
            </Button>
            <Button variant="destructive" onClick={handleClear}>
              <Trash2 />
              Limpar
            </Button>
          </ToolActions>
        </section>
      )}
    </div>
  );
}

export default TxtToCsv;
