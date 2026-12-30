"use client";

import { useState } from "react";
import { cn } from "cn";
import { CircleCheck, CircleX, Search, Trash2 } from "lucide-react";

import HelpToggle from "@/components/HelpToggle";
import ToolActions from "@/components/ToolActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader } from "@/components/ui/empty";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  calculateVerifiers,
  formatCpf,
  generateCpfVariations,
  isValidCpf,
  type CpfVariation,
} from "@/features/cpf-tester/lib/cpf.ts";

type TestResult = {
  base: string;
  correctVerifiers: string;
  correctCpf: string;
  variations: CpfVariation[];
};

function CpfTester() {
  const [cpf, setCpf] = useState("");
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [inputError, setInputError] = useState("");

  const digits = cpf.replace(/\D/g, "");
  const hasCompleteCpf = digits.length === 11;
  const cpfIsValid = hasCompleteCpf && isValidCpf(digits);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value.replace(/\D/g, "").slice(0, 11);
    setCpf(formatCpf(value));
    setTestResult(null);
    setInputError("");
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasCompleteCpf) {
      setInputError("Preencha os 11 dígitos do CPF para testar as variações.");
      setTestResult(null);
      return;
    }

    const base = digits.slice(0, 9);
    const correctVerifiers = calculateVerifiers(base);

    setInputError("");
    setTestResult({
      base,
      correctVerifiers,
      correctCpf: base + correctVerifiers,
      variations: generateCpfVariations(digits),
    });
  }

  function handleClear() {
    setCpf("");
    setTestResult(null);
    setInputError("");
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> digite um CPF para verificar se os
        dígitos informados são válidos. A ferramenta também calcula os dígitos
        verificadores corretos para os nove primeiros números e testa
        substituições individuais em cada posição, listando as combinações
        válidas encontradas. Todo o processamento ocorre no navegador; nenhum
        dado é enviado ao servidor.
      </HelpToggle>

      <form onSubmit={handleSubmit} noValidate>
        <Field data-invalid={Boolean(inputError)}>
          <FieldLabel htmlFor="cpf-tester-input">CPF</FieldLabel>
          <Input
            id="cpf-tester-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={14}
            placeholder="000.000.000-00"
            className="h-12 text-center font-mono text-xl tracking-wider md:text-xl"
            value={cpf}
            onChange={handleChange}
            aria-invalid={
              Boolean(inputError) || (hasCompleteCpf && !cpfIsValid)
            }
            aria-describedby={
              inputError ? "cpf-tester-error" : "cpf-tester-status"
            }
          />
          {inputError && (
            <FieldError id="cpf-tester-error">{inputError}</FieldError>
          )}
        </Field>

        {/* Altura fixa: a tela não pula quando o resultado aparece. */}
        <div
          id="cpf-tester-status"
          className="mt-4 flex h-7 justify-center"
          aria-live="polite"
        >
          {hasCompleteCpf && (
            <Badge
              variant={cpfIsValid ? "success" : "destructive"}
              className="h-7 px-3 text-sm"
            >
              {cpfIsValid ? <CircleCheck /> : <CircleX />}
              {cpfIsValid ? "CPF válido" : "CPF inválido"}
            </Badge>
          )}
        </div>

        <ToolActions>
          <Button type="submit">
            <Search />
            Testar variações
          </Button>
          <Button variant="destructive" onClick={handleClear}>
            <Trash2 />
            Limpar
          </Button>
        </ToolActions>
      </form>

      {testResult && (
        <>
          <section
            className="mt-7 rounded-lg border border-primary/40 bg-secondary p-5 text-center text-md"
            aria-live="polite"
          >
            <h2 className="mb-3 text-lg text-primary">
              Dígitos verificadores corretos
            </h2>
            <p className="mb-3">
              Para a base <strong>{formatCpf(testResult.base)}</strong>, os
              dígitos corretos são{" "}
              <strong>{testResult.correctVerifiers}</strong>:
            </p>
            <p className="inline-block rounded-md border border-dashed border-success bg-card px-4 py-2 font-mono text-xl font-bold text-success max-xs:text-base">
              {formatCpf(testResult.correctCpf)}
            </p>
          </section>

          <section className="mt-7" aria-labelledby="cpf-variations-title">
            <h2 id="cpf-variations-title" className="mb-3.5 text-base">
              Outras combinações válidas encontradas (
              {testResult.variations.length}):
            </h2>

            {testResult.variations.length === 0 ? (
              <Empty className="border p-5">
                <EmptyHeader>
                  <EmptyDescription>
                    Nenhuma variação válida encontrada.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul
                className="max-h-70 divide-y overflow-y-auto rounded-lg border"
                tabIndex={0}
                aria-labelledby="cpf-variations-title"
              >
                {testResult.variations.map((item) => (
                  <li
                    key={item.cpf}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5 max-xs:flex-col max-xs:items-start",
                      item.isOriginal && "bg-success/10",
                    )}
                  >
                    <span className="font-mono">{formatCpf(item.cpf)}</span>
                    <Badge variant={item.isOriginal ? "default" : "secondary"}>
                      {item.isOriginal
                        ? "CPF original digitado"
                        : `Dígito alterado na posição ${item.changedIndex! + 1}`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default CpfTester;
