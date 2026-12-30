"use client";

import { useId, useRef } from "react";

import FileDropzone from "@/components/FileDropzone";
import FileList from "@/components/FileList";
import FilterSelect from "@/components/FilterSelect";
import { Button } from "@/components/ui/button";
import { hasFileExtension } from "@/lib/client/files.ts";

export type CsvFile = {
  file: File | null;
  encoding: string;
  delimiter: string;
};

export const NO_CSV_FILE: CsvFile = {
  file: null,
  encoding: "UTF-8",
  delimiter: ";",
};

const ENCODINGS = [
  { value: "UTF-8", label: "UTF-8" },
  { value: "windows-1252", label: "Windows-1252 (ANSI)" },
  { value: "ISO-8859-1", label: "ISO-8859-1" },
];
const DELIMITERS = [
  { value: ";", label: "Ponto e vírgula (;)" },
  { value: ",", label: "Vírgula (,)" },
  { value: "\t", label: "Tabulação" },
  { value: "|", label: "Barra vertical (|)" },
];

// Arquivo, codificação e delimitador das importações da administração. `onError`: o
// arquivo escolhido não é um CSV.
function CsvFileFields({
  value,
  onChange,
  onError,
  disabled,
}: {
  value: CsvFile;
  onChange: (value: CsvFile) => void;
  onError: (message: string) => void;
  disabled: boolean;
}) {
  const labelId = useId();
  const dropzoneRef = useRef<HTMLDivElement>(null);

  function handleFiles([file]: File[]) {
    if (!file) {
      return;
    }
    const isCsv = hasFileExtension(file, ".csv");
    onChange({ ...value, file: isCsv ? file : null });
    if (!isCsv) {
      onError("Selecione um arquivo com extensão .csv.");
    }
  }

  return (
    // Durante a importação, nada aqui responde.
    <div className="grid gap-5" inert={disabled}>
      <div role="group" aria-labelledby={labelId}>
        <span id={labelId} className="mb-2 block text-sm font-medium">
          Arquivo CSV *
        </span>
        <FileDropzone
          ref={dropzoneRef}
          label="Arraste um arquivo CSV ou clique para selecionar"
          accept=".csv,text/csv"
          onFiles={handleFiles}
        />
        {value.file && (
          <div className="mt-4 flex items-center gap-3 *:first:mt-0 max-sm:flex-col max-sm:items-stretch">
            <FileList files={[value.file]} />
            <Button
              variant="outline"
              onClick={() => {
                onChange({ ...value, file: null });
                dropzoneRef.current?.focus();
              }}
            >
              Limpar arquivo
            </Button>
          </div>
        )}
      </div>
      <div className="flex gap-4 max-sm:flex-col">
        <FilterSelect
          label="Codificação *"
          options={ENCODINGS}
          value={value.encoding}
          onChange={(encoding) => onChange({ ...value, encoding })}
        />
        <FilterSelect
          label="Delimitador *"
          options={DELIMITERS}
          value={value.delimiter}
          onChange={(delimiter) => onChange({ ...value, delimiter })}
        />
      </div>
    </div>
  );
}

export default CsvFileFields;
