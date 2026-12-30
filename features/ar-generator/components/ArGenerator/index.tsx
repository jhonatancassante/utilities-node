"use client";

import { useEffect, useRef, useState } from "react";
import useSWR, { mutate } from "swr";
import { Building2, FileText, Plus, Trash2, Undo2, User } from "lucide-react";

import BusyButton from "@/components/BusyButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import FilterCombobox from "@/components/FilterCombobox";
import HelpToggle from "@/components/HelpToggle";
import Hint from "@/components/Hint";
import SwitchField from "@/components/SwitchField";
import ToolActions from "@/components/ToolActions";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fillFromCep } from "@/features/ar-generator/lib/address.ts";
import type { Address, ArRecord } from "@/features/ar-generator/lib/pdf.ts";
import { showSuccess, showToast } from "@/lib/client/feedback.ts";
import { downloadBlob } from "@/lib/client/files.ts";

type Uf = { sigla: string };
type City = { id: number; nome: string };
type AddressKind = "recipient" | "sender";

const DEFAULT_SENDER: Address = {
  name: "MUNICÍPIO DE NOVA ODESSA - SETOR DE TRIBUTAÇÃO E DÍVIDA ATIVA",
  cep: "13380-017",
  address: "AVENIDA JOÃO PESSOA",
  number: "777",
  complement: "",
  neighborhood: "CENTRO",
  uf: "SP",
  city: "Nova Odessa",
};
const EMPTY: Address = {
  cep: "",
  name: "",
  address: "",
  number: "",
  complement: "",
  neighborhood: "",
  uf: "",
  city: "",
  observation: "",
};
// Lugar de cada campo na grade: duas colunas no tablet, doze no computador.
const FIELD_CLASSES = {
  cep: "md:col-span-4",
  name: "sm:max-md:col-span-full md:col-span-8",
  address: "sm:max-md:col-span-full md:col-span-9",
  number: "md:col-span-3",
  complement: "md:col-span-6",
  neighborhood: "sm:max-md:col-span-full md:col-span-6",
  uf: "md:col-span-3",
  city: "sm:max-md:col-span-full md:col-span-9",
  observation: "col-span-full",
};
const IBGE = "https://servicodados.ibge.gov.br/api/v1/localidades/estados";

async function loadLogoAsPng(blob: Blob) {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = objectUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Não foi possível preparar o logo.");
    }
    context.drawImage(image, 0, 0);
    const base64 = canvas.toDataURL("image/png").split(",")[1]!;
    return Uint8Array.from(atob(base64), (character) =>
      character.charCodeAt(0),
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// Garante que o valor atual apareça mesmo antes de a lista do IBGE chegar.
function toOptions(names: string[], current: string) {
  const known = !current || names.includes(current);
  return (known ? names : [current, ...names]).map((name) => ({
    value: name,
    label: name,
  }));
}

function AddressFields({
  value,
  setValue,
  prefix,
  ufs,
  cities,
  onUfChange,
  onCepBlur,
  observation = false,
}: {
  value: Address;
  setValue: React.Dispatch<React.SetStateAction<Address>>;
  prefix: string;
  ufs: Uf[];
  cities: City[];
  onUfChange: (uf: string) => void;
  onCepBlur: () => void;
  observation?: boolean;
}) {
  const update = (field: keyof Address, next: string) =>
    setValue((current) => ({ ...current, [field]: next }));
  const input = (
    field: keyof typeof FIELD_CLASSES,
    label: string,
    required = true,
    maxLength = 65,
  ) => (
    <Field className={FIELD_CLASSES[field]}>
      <FieldLabel htmlFor={`${prefix}-${field}`}>
        {label}
        {required ? " *" : ""}
      </FieldLabel>
      <Input
        id={`${prefix}-${field}`}
        name={`${prefix}-${field}`}
        value={value[field] ?? ""}
        required={required}
        maxLength={maxLength}
        inputMode={
          field === "cep" || field === "number" ? "numeric" : undefined
        }
        onChange={(event) => {
          let next = event.target.value;
          if (field === "cep") {
            next = next
              .replace(/\D/g, "")
              .slice(0, 8)
              .replace(/^(\d{5})(\d)/, "$1-$2");
          }
          if (field === "number") {
            next = next.replace(/\D/g, "").slice(0, 8);
          }
          update(field, next);
        }}
        pattern={field === "cep" ? "[0-9]{5}-[0-9]{3}" : undefined}
        title={field === "cep" ? "Informe um CEP com oito dígitos." : undefined}
        onBlur={field === "cep" ? onCepBlur : undefined}
      />
    </Field>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-12">
      {input("cep", "CEP", true, 9)}
      {input("name", "Nome / Empresa", true, 65)}
      {input("address", "Endereço", true, 50)}
      {input("number", "Número", true, 8)}
      {input("complement", "Complemento", false, 50)}
      {input("neighborhood", "Bairro", true, 50)}
      <FilterCombobox
        className={FIELD_CLASSES.uf}
        label="UF"
        options={toOptions(
          ufs.map((uf) => uf.sigla),
          value.uf,
        )}
        value={value.uf}
        onChange={onUfChange}
        placeholder="Selecione..."
        searchPlaceholder="Pesquisar UF"
        emptyMessage="Nenhuma UF encontrada."
        required
      />
      <FilterCombobox
        className={FIELD_CLASSES.city}
        label="Cidade"
        options={toOptions(
          cities.map((city) => city.nome),
          value.city,
        )}
        value={value.city}
        onChange={(city) => update("city", city)}
        placeholder={
          value.uf ? "Selecione a cidade..." : "Selecione a UF primeiro"
        }
        searchPlaceholder="Pesquisar cidades"
        emptyMessage="Nenhuma cidade encontrada."
        required
        disabled={!value.uf || !cities.length}
      />
      {observation && input("observation", "Observação", false, 90)}
    </div>
  );
}

async function fetchCities(url: string): Promise<City[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error();
  }
  return response.json();
}

const getCitiesUrl = (uf: string) => `${IBGE}/${uf}/municipios?orderBy=nome`;

// Sem a lista de UFs, o aviso de que o IBGE não respondeu já apareceu.
function useCities(uf: string, warnOnError: boolean) {
  const { data } = useSWR(uf ? getCitiesUrl(uf) : null, fetchCities, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    onError: () =>
      warnOnError &&
      showToast("error", "Não foi possível carregar as cidades dessa UF."),
  });
  return data ?? [];
}

function ArGenerator() {
  const [tab, setTab] = useState("recipient");
  const [recipient, setRecipient] = useState(EMPTY);
  const [sender, setSender] = useState(DEFAULT_SENDER);
  const [records, setRecords] = useState<ArRecord[]>([]);
  const [includeSenderLabels, setIncludeSenderLabels] = useState(false);
  const [ufs, setUfs] = useState<Uf[]>([]);
  const [logoBytes, setLogoBytes] = useState<Uint8Array | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const recipientCities = useCities(recipient.uf, ufs.length > 0);
  const senderCities = useCities(sender.uf, ufs.length > 0);

  // O formulário de agora, para a resposta do CEP saber se ainda serve.
  const formsRef = useRef({ recipient, sender });
  useEffect(() => {
    formsRef.current = { recipient, sender };
  }, [recipient, sender]);

  useEffect(() => {
    let active = true;
    fetch(`${IBGE}?orderBy=nome`)
      .then((response) => {
        if (!response.ok) {
          throw new Error();
        }
        return response.json();
      })
      .then((data) => {
        if (active) {
          setUfs(data);
        }
      })
      .catch(() => {
        if (active) {
          showToast("error", "Não foi possível carregar as UFs do IBGE.");
        }
      });
    fetch("/correios-logo.gif")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Logo indisponível.");
        }
        return response.blob();
      })
      .then(loadLogoAsPng)
      .then((bytes) => {
        if (active) {
          setLogoBytes(bytes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function changeUf(kind: AddressKind, uf: string) {
    const setter = kind === "recipient" ? setRecipient : setSender;
    setter((current) => ({ ...current, uf, city: "" }));
    // Escolher de novo a mesma UF tenta outra vez, se a lista tinha falhado.
    mutate(getCitiesUrl(uf));
  }

  async function lookupCep(kind: AddressKind) {
    const data = kind === "recipient" ? recipient : sender;
    const setter = kind === "recipient" ? setRecipient : setSender;
    const cep = data.cep.replace(/\D/g, "");
    if (cep.length !== 8) {
      return;
    }
    // Com outro CEP ou outra UF, a resposta é de um endereço que já mudou.
    const isCurrent = () => {
      const form = formsRef.current[kind];
      return form.cep === data.cep && form.uf === data.uf;
    };
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!response.ok) {
        throw new Error();
      }
      const result = await response.json();
      if (!isCurrent()) {
        return;
      }
      if (result.erro) {
        showToast("error", "CEP não encontrado na base do ViaCEP.");
        return;
      }
      setter((current) => fillFromCep(data, current, result));
    } catch {
      if (isCurrent()) {
        showToast(
          "error",
          "Não foi possível consultar o CEP. Tente novamente.",
        );
      }
    }
  }

  function addRecord(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const senderForm = document.getElementById(
      "sender-form",
    ) as HTMLFormElement | null;
    if (!senderForm?.checkValidity()) {
      setTab("sender");
      window.requestAnimationFrame(() => senderForm?.reportValidity());
      return;
    }
    const requiredFields: (keyof Address)[] = [
      "cep",
      "name",
      "address",
      "number",
      "neighborhood",
      "uf",
      "city",
    ];
    const recipientIsIncomplete = requiredFields.some(
      (field) => !recipient[field]?.trim(),
    );
    const senderIsIncomplete = requiredFields.some(
      (field) => !sender[field]?.trim(),
    );

    if (recipientIsIncomplete || senderIsIncomplete) {
      showToast(
        "error",
        "Preencha todos os campos obrigatórios com informações válidas.",
      );
      return;
    }

    const cleanRecipient = Object.fromEntries(
      Object.entries(recipient).map(([field, value]) => [field, value.trim()]),
    ) as Address;
    const cleanSender = Object.fromEntries(
      Object.entries(sender).map(([field, value]) => [field, value.trim()]),
    ) as Address;

    setRecords((current) => [
      ...current,
      { ...cleanRecipient, sender: cleanSender },
    ]);
    setRecipient(EMPTY);
    showSuccess("Destinatário incluído na lista.");
  }

  // Sem destinatários, a lista some com o botão clicado: o foco vai para o CEP.
  function focusCep() {
    document.getElementById(`${tab}-cep`)?.focus();
  }

  async function printPdf() {
    if (!records.length || busy) {
      return;
    }
    setBusy(true);
    try {
      const result = await (
        await import("@/features/ar-generator/lib/pdf.ts")
      ).generateArPdf(records, includeSenderLabels, logoBytes);
      downloadBlob(
        // O `pdf-lib` nunca devolve memória compartilhada, que o `Blob` não aceita.
        new Blob([result.bytes as Uint8Array<ArrayBuffer>], {
          type: "application/pdf",
        }),
        result.filename,
      );
      showSuccess(`PDF gerado: ${result.filename}`);
    } catch {
      showToast(
        "error",
        "Não foi possível gerar o PDF. Confira os dados e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }

  function clearRecords() {
    setRecords([]);
    setRecipient(EMPTY);
    setIncludeSenderLabels(false);
    showToast("info", "Lista de destinatários limpa.");
    focusCep();
  }

  return (
    <div>
      <HelpToggle>
        <strong>Como funciona:</strong> cadastre os destinatários e os dados do
        remetente. Cada registro guarda uma cópia do remetente vigente no
        momento da inclusão. O PDF contém dois ARs por página A4 e, em páginas
        separadas, etiquetas de endereçamento. A geração ocorre no navegador; as
        consultas de CEP e localidades utilizam ViaCEP e IBGE.
      </HelpToggle>
      {/* As duas abas ficam montadas: a inclusão confere os dois formulários. */}
      <Tabs value={tab} onValueChange={setTab} className="mt-6 gap-5">
        <TabsList className="w-full" aria-label="Dados do aviso de recebimento">
          <TabsTrigger value="recipient">
            <User />
            Destinatário
          </TabsTrigger>
          <TabsTrigger value="sender">
            <Building2 />
            Remetente
          </TabsTrigger>
        </TabsList>
        <TabsContent value="recipient" keepMounted>
          <form id="recipient-form" onSubmit={addRecord}>
            <AddressFields
              value={recipient}
              setValue={setRecipient}
              prefix="recipient"
              ufs={ufs}
              cities={recipientCities}
              onUfChange={(uf) => changeUf("recipient", uf)}
              onCepBlur={() => lookupCep("recipient")}
              observation
            />
          </form>
        </TabsContent>
        <TabsContent value="sender" keepMounted>
          <form id="sender-form" onSubmit={(event) => event.preventDefault()}>
            <AddressFields
              value={sender}
              setValue={setSender}
              prefix="sender"
              ufs={ufs}
              cities={senderCities}
              onUfChange={(uf) => changeUf("sender", uf)}
              onCepBlur={() => lookupCep("sender")}
            />
            <ToolActions>
              <Button
                variant="outline"
                onClick={() => {
                  setSender(DEFAULT_SENDER);
                  mutate(getCitiesUrl(DEFAULT_SENDER.uf));
                }}
              >
                <Undo2 />
                Restaurar remetente padrão
              </Button>
            </ToolActions>
          </form>
        </TabsContent>
      </Tabs>
      <ToolActions>
        <Button
          onClick={() => {
            setTab("recipient");
            window.requestAnimationFrame(() =>
              (
                document.getElementById(
                  "recipient-form",
                ) as HTMLFormElement | null
              )?.requestSubmit(),
            );
          }}
        >
          <Plus />
          Incluir destinatário
        </Button>
      </ToolActions>
      {records.length > 0 && (
        <section className="mt-7" aria-labelledby="ar-records-title">
          <h2 id="ar-records-title" className="mb-3 text-lg">
            Destinatários cadastrados ({records.length})
          </h2>
          <ItemGroup className="gap-2">
            {records.map((record, index) => (
              <Item
                key={`${record.cep}-${index}`}
                variant="outline"
                size="sm"
                role="listitem"
                className="flex-nowrap"
              >
                <ItemContent className="min-w-0 wrap-anywhere">
                  <ItemTitle className="line-clamp-none">
                    {record.name}
                  </ItemTitle>
                  <ItemDescription className="line-clamp-none">
                    {record.address}, {record.number}
                    {record.complement && ` (${record.complement})`},{" "}
                    {record.neighborhood}, {record.city}/{record.uf}, CEP{" "}
                    {record.cep}
                  </ItemDescription>
                  {record.observation && (
                    <ItemDescription className="line-clamp-none">
                      Observação: {record.observation}
                    </ItemDescription>
                  )}
                </ItemContent>
                <ItemActions>
                  <Hint label={`Excluir ${record.name}`}>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-destructive"
                      aria-label={`Excluir ${record.name}`}
                      onClick={() => {
                        setRecords((current) =>
                          current.filter((item) => item !== record),
                        );
                        if (records.length === 1) {
                          focusCep();
                        }
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </Hint>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
          <div className="mx-auto mt-5 w-fit">
            <SwitchField
              label="Incluir etiqueta com os dados do remetente?"
              checked={includeSenderLabels}
              onChange={setIncludeSenderLabels}
            />
          </div>
          <ToolActions>
            <BusyButton
              onClick={printPdf}
              icon={FileText}
              isBusy={busy}
              busyLabel="Gerando PDF..."
            >
              Gerar PDF
            </BusyButton>
            <Button variant="destructive" onClick={() => setConfirmClear(true)}>
              <Trash2 />
              Limpar tudo
            </Button>
          </ToolActions>
        </section>
      )}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Limpar a lista de destinatários?"
        confirmLabel="Limpar tudo"
        onConfirm={clearRecords}
        destructive
      >
        Os destinatários cadastrados e o que está preenchido no formulário serão
        apagados.
      </ConfirmDialog>
    </div>
  );
}

export default ArGenerator;
