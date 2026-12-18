"use client";

import { useState, type FormEvent } from "react";
import TokenForm from "./TokenForm";

const services = [
  { id: "token-service", label: "Token" },
  { id: "tcar-service", label: "Tcar" },
] as const;

const tcarOperations = ["Reset utenza", "Attivazione concessionaria su Tcar"] as const;

const tcarResetFields = [
  { name: "dealerCode", label: "Codice dealer" },
  { name: "companyName", label: "Ragione sociale" },
  { name: "salesCode", label: "SalesCode venditore" },
];

const tcarOfficeFields = [
  { name: "city", label: "Città" },
  { name: "address", label: "Indirizzo" },
  { name: "postalCode", label: "CAP", inputMode: "numeric" },
] as const;

function TcarField({ name, label, inputMode }: { name: string; label: string; inputMode?: "numeric" }) {
  return (
    <label className="block sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-3">
      <span className="mb-1.5 block font-medium lg:mb-0.5">{label}</span>
      <input
        name={name}
        type="text"
        inputMode={inputMode}
        onChange={({ currentTarget: input }) => {
          const capitalizeInitial = (word: string) =>
            word.replace(/\p{L}/u, (initial) => initial.toLocaleUpperCase("it"));
          const formatted = name === "address"
            ? capitalizeInitial(input.value)
            : input.value.replace(/\S+/gu, capitalizeInitial);
          if (formatted === input.value) return;

          const { selectionStart, selectionEnd } = input;
          input.value = formatted;
          input.setSelectionRange(selectionStart, selectionEnd);
        }}
        className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-2.5 lg:py-1"
        required
      />
    </label>
  );
}

const tcarResetResults = [
  {
    fields: [{ label: "Titolo Jira interna MISD", rows: 1 }],
    details: [
      ["Tipo", "TASK"],
      ["Componente", "DLR RESET UTENZA TCAR"],
      ["Direction", "DSI"],
      ["On hold reason", "2 level"],
    ],
  },
  {
    fields: [{ label: "Titolo Jira IRN", rows: 1 }, { label: "Testo", rows: 9 }],
    details: [
      ["Tipo", "TASK"],
      ["Componente", "nsi-operations"],
      ["Assegnatario", "Antonello Cordella"],
    ],
  },
];

const tcarActivationResults = [
  {
    fields: [{ label: "Titolo Jira interna MISD", rows: 1 }, { label: "Testo", rows: 9 }],
    details: [],
  },
];

export default function ServiceSwitcher() {
  const [tcarOperation, setTcarOperation] = useState<(typeof tcarOperations)[number] | null>(null);
  const [activeService, setActiveService] = useState<(typeof services)[number]["id"]>("token-service");

  const [resetTicket, setResetTicket] = useState<{ title: string; text: string } | null>(null);
  const [activationTicket, setActivationTicket] = useState<{ title: string; text: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const isReset = tcarOperation === "Reset utenza";
  const ticket = isReset ? resetTicket : activationTicket;
  const resultGroups = isReset ? tcarResetResults : tcarActivationResults;

  function generateResetTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const dealerCode = String(fields.get("dealerCode") ?? "").trim();
    const companyName = String(fields.get("companyName") ?? "").trim().toLocaleUpperCase("it");
    const salesCode = String(fields.get("salesCode") ?? "").trim();
    if (!dealerCode || !companyName || !salesCode) return;

    const dealerLiteral = dealerCode.replace(/'/g, "''");
    const salesLiteral = salesCode.replace(/'/g, "''");
    setResetTicket({
      title: `${dealerCode} - ${companyName} - RESET UTENZA TCAR`,
      text: [
        "Ciao @antonello.cordella@mobiliza-fs.com",
        "puoi cancellare la seguente query?",
        "",
        `SELECT * FROM UTILITA.PVF_VENDITORI WHERE CODICE_CONCESSIONARIO_NSI = '${dealerLiteral}' AND CODICE_VENDITORE = '${salesLiteral}'`,
        "",
        "Grazie",
      ].join("\n"),
    });
    setCopyStatus("");
  }

  function generateActivationTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const dealerCode = String(fields.get("dealerCode") ?? "").trim();
    const companyName = String(fields.get("companyName") ?? "").trim();
    const city = String(fields.get("city") ?? "").trim();
    const address = String(fields.get("address") ?? "").trim();
    const postalCode = String(fields.get("postalCode") ?? "").trim();
    if (!dealerCode || !companyName || !city || !address || !postalCode) return;

    setActivationTicket({
      title: `${dealerCode.toLocaleUpperCase("it")} - ${companyName.toLocaleUpperCase("it")} -  ATTIVAZIONE TCAR`,
      text: [
        "Salve,",
        "nuova richiesta di abilitazione al modulo finanziario RCI su TCAR per la concessionaria in oggetto.",
        "",
        `Codice concessionario: ${dealerCode}`,
        `Ragione sociale: ${companyName}`,
        `                Città: ${city}`,
        `                Indirizzo: ${address}`,
        `                CAP: ${postalCode}`,
        "",
        "Grazie per la collaborazione",
      ].join("\n"),
    });
    setCopyStatus("");
  }

  async function copyTicketField(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus("Copiato.");
    } catch {
      setCopyStatus("Copia automatica non disponibile. Seleziona e copia il testo.");
    }
  }

  return (
    <>
      <div role="group" aria-label="Servizi" className="flex items-end gap-1 px-6">
        {services.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-controls={id}
            aria-pressed={activeService === id}
            onClick={() => setActiveService(id)}
            className="relative -mb-px min-w-24 cursor-pointer rounded-t-xl border border-[#c6ad8c] bg-[#eee2ce] px-5 pt-2 pb-1.5 font-serif text-xl font-semibold text-[#6b5138] transition-colors hover:bg-[#e6d5bc] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765937] aria-pressed:z-10 aria-pressed:border-b-[#fffaf0] aria-pressed:bg-[#fffaf0] aria-pressed:pb-2.5 aria-pressed:text-[#34291e]"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rounded-3xl border border-[#d8c8af] bg-[#fffaf0] p-6 shadow-sm sm:p-10 lg:has-[[data-reset-results]]:p-4">
        <section id="token-service" aria-label="Token" hidden={activeService !== "token-service"}>
          <TokenForm />
        </section>
        <section id="tcar-service" aria-label="Tcar" hidden={activeService !== "tcar-service"}>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:text-sm">
            <div className="min-w-0">
              <fieldset className="space-y-2 lg:space-y-1">
                <legend className="mb-3 font-semibold lg:mb-1">Scegli un’operazione</legend>
                {tcarOperations.map((operation) => (
                  <label
                    key={operation}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#d8c8af] px-4 py-3 lg:py-1.5 has-[:checked]:border-[#765937] has-[:checked]:bg-[#eee2ce]"
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-[#765937]"
                      checked={tcarOperation === operation}
                      onChange={() => {
                        setTcarOperation(tcarOperation === operation ? null : operation);
                        setCopyStatus("");
                      }}
                    />
                    {operation}
                  </label>
                ))}
              </fieldset>
              <form
                hidden={tcarOperation !== "Reset utenza"}
                onSubmit={generateResetTicket}
                onChange={() => {
                  setResetTicket(null);
                  setCopyStatus("");
                }}
                aria-label="Dati per il reset utenza"
                className="mt-7 space-y-2 border-t border-[#d8c8af] pt-6 lg:mt-3 lg:pt-3"
              >
                {tcarResetFields.map((field) => <TcarField key={field.name} {...field} />)}
                <button type="submit" className="cursor-pointer rounded-lg bg-[#514031] px-4 py-2.5 font-semibold text-white hover:bg-[#3b2e23] lg:px-3 lg:py-1.5">
                  Genera Ticket
                </button>
              </form>
              <form
                hidden={tcarOperation !== "Attivazione concessionaria su Tcar"}
                onSubmit={generateActivationTicket}
                onChange={() => {
                  setActivationTicket(null);
                  setCopyStatus("");
                }}
                aria-label="Dati per l’attivazione della concessionaria"
                className="mt-7 space-y-2 border-t border-[#d8c8af] pt-6 lg:mt-3 lg:pt-3"
              >
                {tcarResetFields.slice(0, 2).map((field) => <TcarField key={field.name} {...field} />)}
                <fieldset className="space-y-2 rounded-lg border border-[#d8c8af] p-3">
                  <legend className="px-1 font-semibold">Sede legale</legend>
                  {tcarOfficeFields.map((field) => <TcarField key={field.name} {...field} />)}
                </fieldset>
                <button type="submit" className="cursor-pointer rounded-lg bg-[#514031] px-4 py-2.5 font-semibold text-white hover:bg-[#3b2e23] lg:px-3 lg:py-1.5">
                  Genera Ticket
                </button>
              </form>
            </div>
            {tcarOperation && (
              <div className="min-w-0 space-y-2">
                {resultGroups.map(({ fields, details }) => (
                  <section key={fields[0].label} className="space-y-1 rounded-xl bg-[#eee2ce] p-2">
                    {fields.map(({ label, rows }) => {
                      const value = (label === "Testo" ? ticket?.text : ticket?.title) ?? "";
                      return (
                        <div key={label} className="flex items-end gap-2">
                          <label className="block min-w-0 flex-1 font-semibold">
                            {label}
                            <textarea
                              className="mt-0.5 block w-full resize-y rounded-lg border border-[#ae9b81] bg-[#fffaf0] px-2 py-1 font-normal leading-4"
                              rows={rows}
                              value={value}
                              readOnly
                            />
                          </label>
                          <button
                            type="button"
                            className="cursor-pointer rounded-lg bg-[#514031] px-3 py-1.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label={`Copia ${label}`}
                            disabled={!value}
                            onClick={() => copyTicketField(value)}
                          >
                            Copia
                          </button>
                        </div>
                      );
                    })}
                    {details.length > 0 && (
                      <dl className="space-y-0.5 border-l-2 border-[#ae9b81] pl-3 text-sm text-[#685643]">
                        {details.map(([label, value]) => (
                          <div key={label}>
                            <dt className="inline font-semibold">{label}:</dt>{" "}
                            <dd className="inline break-words">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </section>
                ))}
                <p role="status" className="text-sm empty:hidden">{copyStatus}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
