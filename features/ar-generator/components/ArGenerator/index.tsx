"use client";

import DataTable from "@/components/DataTable";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import HelpToggle from "@/components/HelpToggle";
import StatusMessage from "@/components/StatusMessage";
import { downloadBlob } from "@/lib/client/files.ts";
import type { Address, ArRecord } from "@/features/ar-generator/lib/pdf.ts";
import type { Feedback } from "@/lib/client/feedback.ts";
import styles from "./index.module.css";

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
    field: keyof Address,
    label: string,
    required = true,
    maxLength = 65,
  ) => (
    <label className={styles.field} key={field}>
      <span>
        {label}
        {required ? " *" : ""}
      </span>
      <input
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
    </label>
  );
  return (
    <div className={styles.formGrid}>
      {input("cep", "CEP", true, 9)}
      {input("name", "Nome / Empresa", true, 65)}
      {input("address", "Endereço", true, 50)}
      {input("number", "Número", true, 8)}
      {input("complement", "Complemento", false, 50)}
      {input("neighborhood", "Bairro", true, 50)}
      <label className={styles.field}>
        <span>UF *</span>
        <select
          required
          value={value.uf}
          onChange={(event) => onUfChange(event.target.value)}
        >
          <option value="">Selecione...</option>
          {value.uf && !ufs.some((uf) => uf.sigla === value.uf) && (
            <option value={value.uf}>{value.uf}</option>
          )}
          {ufs.map((uf) => (
            <option key={uf.sigla} value={uf.sigla}>
              {uf.sigla}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span>Cidade *</span>
        <select
          required
          disabled={!value.uf || !cities.length}
          value={value.city}
          onChange={(event) => update("city", event.target.value)}
        >
          <option value="">
            {value.uf ? "Selecione a cidade..." : "Selecione a UF primeiro"}
          </option>
          {value.city && !cities.some((city) => city.nome === value.city) && (
            <option value={value.city}>{value.city}</option>
          )}
          {cities.map((city) => (
            <option key={city.id} value={city.nome}>
              {city.nome}
            </option>
          ))}
        </select>
      </label>
      {observation && input("observation", "Observação", false, 60)}
    </div>
  );
}
export default function ArGenerator() {
  const [tab, setTab] = useState("recipient");
  const [recipient, setRecipient] = useState(EMPTY);
  const [sender, setSender] = useState(DEFAULT_SENDER);
  const [records, setRecords] = useState<ArRecord[]>([]);
  const [includeSenderLabels, setIncludeSenderLabels] = useState(false);
  const [ufs, setUfs] = useState<Uf[]>([]);
  const [recipientCities, setRecipientCities] = useState<City[]>([]);
  const [senderCities, setSenderCities] = useState<City[]>([]);
  const [logoBytes, setLogoBytes] = useState<Uint8Array | null>(null);
  const [status, setStatus] = useState<Feedback>({ type: "info", message: "" });
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const requestIds = useRef({ recipient: 0, sender: 0 });

  // Uma consulta nova, ou o formulário limpo, descarta as respostas de CEP e
  // cidades que ainda não chegaram: elas são de um endereço que já mudou.
  function startRequest(kind: AddressKind) {
    requestIds.current[kind] += 1;
    const id = requestIds.current[kind];
    return () => requestIds.current[kind] === id;
  }

  useEffect(() => {
    let active = true;
    const requests = requestIds.current;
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
          setStatus({
            type: "error",
            message: "Não foi possível carregar as UFs do IBGE.",
          });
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
    fetch(`${IBGE}/SP/municipios?orderBy=nome`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (active && requests.sender === 0) {
          setSenderCities(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function fetchCities(
    kind: AddressKind,
    uf: string,
    isCurrent = startRequest(kind),
  ) {
    const setter = kind === "recipient" ? setRecipientCities : setSenderCities;
    setter([]);
    if (!uf) {
      return;
    }
    try {
      const response = await fetch(`${IBGE}/${uf}/municipios?orderBy=nome`);
      if (!response.ok) {
        throw new Error();
      }
      const cities = await response.json();
      if (isCurrent()) {
        setter(cities);
      }
    } catch {
      if (isCurrent()) {
        setStatus({
          type: "error",
          message: "Não foi possível carregar as cidades dessa UF.",
        });
      }
    }
  }

  function changeUf(kind: AddressKind, uf: string) {
    const setter = kind === "recipient" ? setRecipient : setSender;
    setter((current) => ({ ...current, uf, city: "" }));
    fetchCities(kind, uf);
  }

  async function lookupCep(kind: AddressKind) {
    const data = kind === "recipient" ? recipient : sender;
    const setter = kind === "recipient" ? setRecipient : setSender;
    const cep = data.cep.replace(/\D/g, "");
    if (cep.length !== 8) {
      return;
    }
    const isCurrent = startRequest(kind);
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
        setStatus({
          type: "error",
          message: "CEP não encontrado na base do ViaCEP.",
        });
        return;
      }
      setter((current) => ({
        ...current,
        address: result.logradouro || current.address,
        neighborhood: result.bairro || current.neighborhood,
        complement: current.complement || result.complemento || "",
        uf: result.uf || current.uf,
        city: result.localidade || current.city,
      }));
      if (result.uf) {
        await fetchCities(kind, result.uf, isCurrent);
      }
    } catch {
      if (isCurrent()) {
        setStatus({
          type: "error",
          message: "Não foi possível consultar o CEP. Tente novamente.",
        });
      }
    }
  }

  function clearRecipient() {
    startRequest("recipient");
    setRecipient(EMPTY);
    setRecipientCities([]);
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
      setStatus({
        type: "error",
        message:
          "Preencha todos os campos obrigatórios com informações válidas.",
      });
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
    clearRecipient();
    setStatus({ type: "success", message: "Destinatário incluído na lista." });
  }

  async function printPdf() {
    if (!records.length || busy) {
      return;
    }
    setBusy(true);
    setStatus({
      type: "info",
      message: "Gerando ARs e etiquetas no navegador...",
    });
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
      setStatus({ type: "success", message: `PDF gerado: ${result.filename}` });
    } catch {
      setStatus({
        type: "error",
        message:
          "Não foi possível gerar o PDF. Confira os dados e tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  function clearRecords() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setRecords([]);
    clearRecipient();
    setIncludeSenderLabels(false);
    setConfirmClear(false);
    setStatus({ type: "info", message: "Lista de destinatários limpa." });
  }

  return (
    <div className={styles.wrapper}>
      <HelpToggle>
        <strong>Como funciona:</strong> cadastre os destinatários e os dados do
        remetente. Cada registro guarda uma cópia do remetente vigente no
        momento da inclusão. O PDF contém dois ARs por página A4 e, em páginas
        separadas, etiquetas de endereçamento. A geração ocorre no navegador; as
        consultas de CEP e localidades utilizam ViaCEP e IBGE.
      </HelpToggle>
      <div
        className={styles.tabs}
        role="tablist"
        aria-label="Dados do aviso de recebimento"
      >
        <button
          type="button"
          role="tab"
          id="tab-recipient"
          aria-controls="recipient-panel"
          aria-selected={tab === "recipient"}
          tabIndex={tab === "recipient" ? 0 : -1}
          onClick={() => setTab("recipient")}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              setTab("sender");
              document.getElementById("tab-sender")?.focus();
            }
          }}
        >
          <i className="fas fa-user" aria-hidden="true"></i> Destinatário
        </button>
        <button
          type="button"
          role="tab"
          id="tab-sender"
          aria-controls="sender-panel"
          aria-selected={tab === "sender"}
          tabIndex={tab === "sender" ? 0 : -1}
          onClick={() => setTab("sender")}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              setTab("recipient");
              document.getElementById("tab-recipient")?.focus();
            }
          }}
        >
          <i className="fas fa-building" aria-hidden="true"></i> Remetente
        </button>
      </div>
      <form
        id="recipient-form"
        onSubmit={addRecord}
        hidden={tab !== "recipient"}
      >
        <div
          id="recipient-panel"
          role="tabpanel"
          aria-labelledby="tab-recipient"
        >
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
        </div>
      </form>
      <form
        id="sender-form"
        onSubmit={(event) => event.preventDefault()}
        hidden={tab !== "sender"}
      >
        <div id="sender-panel" role="tabpanel" aria-labelledby="tab-sender">
          <AddressFields
            value={sender}
            setValue={setSender}
            prefix="sender"
            ufs={ufs}
            cities={senderCities}
            onUfChange={(uf) => changeUf("sender", uf)}
            onCepBlur={() => lookupCep("sender")}
          />
          <div className={styles.actions}>
            <Button
              type="button"
              variant="outline"
              icon="fa-undo"
              onClick={() => {
                setSender(DEFAULT_SENDER);
                fetchCities("sender", "SP");
              }}
            >
              Restaurar remetente padrão
            </Button>
          </div>
        </div>
      </form>
      <div className={styles.actions}>
        <Button
          type="button"
          icon="fa-plus"
          onClick={() => {
            if (tab !== "recipient") {
              setTab("recipient");
            }
            window.requestAnimationFrame(() =>
              (
                document.getElementById(
                  "recipient-form",
                ) as HTMLFormElement | null
              )?.requestSubmit(),
            );
          }}
        >
          Incluir destinatário
        </Button>
      </div>
      {records.length > 0 && (
        <section className={styles.tableSection}>
          <h2>Destinatários cadastrados ({records.length})</h2>
          <DataTable
            records={records}
            caption="Destinatários cadastrados"
            getRowKey={(record, index) => `${record.cep}-${index}`}
            columns={[
              { key: "name", label: "Nome" },
              {
                key: "address",
                label: "Endereço",
                render: (record) =>
                  `${record.address}, ${record.number}${record.complement ? ` (${record.complement})` : ""}`,
              },
              { key: "neighborhood", label: "Bairro" },
              {
                key: "city",
                label: "Cidade/UF",
                render: (record) => `${record.city}/${record.uf}`,
              },
              { key: "cep", label: "CEP" },
              {
                key: "observation",
                label: "Observação",
                render: (record) => record.observation || "—",
              },
            ]}
            renderActions={(record) => (
              <button
                type="button"
                className={styles.deleteButton}
                aria-label={`Excluir ${record.name}`}
                onClick={() =>
                  setRecords((current) =>
                    current.filter((item) => item !== record),
                  )
                }
              >
                <i className="fas fa-trash-alt" aria-hidden="true"></i>
              </button>
            )}
          />
          <label className={styles.switchRow}>
            <span>Incluir etiqueta com os dados do remetente?</span>
            <input
              type="checkbox"
              role="switch"
              checked={includeSenderLabels}
              onChange={(event) => setIncludeSenderLabels(event.target.checked)}
            />
            <strong>{includeSenderLabels ? "Sim" : "Não"}</strong>
          </label>
          <div className={styles.actions}>
            <Button
              variant="success"
              icon="fa-file-pdf"
              onClick={printPdf}
              disabled={busy}
            >
              {busy ? "Gerando PDF..." : "Gerar PDF"}
            </Button>
            <Button variant="danger" icon="fa-trash-alt" onClick={clearRecords}>
              {confirmClear ? "Confirmar limpeza" : "Limpar tudo"}
            </Button>
          </div>
        </section>
      )}
      <StatusMessage type={status.type} resetKey={status}>
        {status.message}
      </StatusMessage>
    </div>
  );
}
