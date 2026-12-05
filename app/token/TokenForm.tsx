"use client";

import { useState, type FormEvent } from "react";

const demoOperations = {
  newToken: {
    label: "nuova token",
    fields: ["Numero di partenza", "Numero da aggiungere"],
    phrase: (first: number, second: number) =>
      `Nuova token: il numero assegnato è ${first + second}.`,
  },
  resend: {
    label: "reinvio credenziali",
    fields: ["Numero di partenza", "Numero da sottrarre"],
    phrase: (first: number, second: number) =>
      `Reinvio credenziali: il numero di conferma è ${first - second}.`,
  },
};

const operationLabels = {
  newToken: demoOperations.newToken.label,
  reset: "reset token",
  resend: demoOperations.resend.label,
};

type Operation = keyof typeof operationLabels;

const resetFields = [
  { name: "dealer", label: "Nome concessionaria", type: "text" },
  { name: "seller", label: "Nome venditore", type: "text" },
  { name: "sellerSurname", label: "Cognome venditore", type: "text" },
  { name: "email", label: "E-mail venditore", type: "email" },
  { name: "dealerCode", label: "Codice dealer MFS (NSI 4-14-1-1)", type: "text" },
];

const choices = Object.keys(operationLabels) as Operation[];

const primaryButton =
  "rounded-lg bg-[#514031] px-4 py-2.5 font-semibold text-white group-has-[[data-reset-results]]:lg:px-3 group-has-[[data-reset-results]]:lg:py-1.5 hover:bg-[#3b2e23]";

function capitalizeName(value: string) {
  return value.replace(/^(\s*)(\S)(.*)$/u, (_, spaces: string, initial: string, rest: string) =>
    spaces + initial.toLocaleUpperCase("it") + rest.toLocaleLowerCase("it"),
  );
}

export default function TokenForm() {
  const [selected, setSelected] = useState<Operation | null>(null);
  const [firstTitle, setFirstTitle] = useState("");
  const [title, setTitle] = useState("");
  const [phrase, setPhrase] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const operation = selected && selected !== "reset" ? demoOperations[selected] : null;

  function clearResult() {
    setFirstTitle("");
    setTitle("");
    setPhrase("");
    setCopyStatus("");
  }

  function generatePhrase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();


    const fields = new FormData(event.currentTarget);
    if (selected === "reset") {
      const brand = String(fields.get("brand"));
      const dealer = String(fields.get("dealer")).trim();
      const seller = String(fields.get("seller")).trim();
      const sellerSurname = String(fields.get("sellerSurname")).trim();
      const email = String(fields.get("email")).trim();
      const dealerCode = String(fields.get("dealerCode")).trim();
      const formattedName = capitalizeName(seller);
      const fullName = `${formattedName} ${sellerSurname.toLocaleUpperCase("it")}`;
      const formattedBrand = brand.toLocaleUpperCase("it");
      setFirstTitle(`${dealerCode.slice(-5)} - ${dealer.toLocaleUpperCase("it")} - RESET TOKEN`);
      setTitle(`${formattedBrand} ITALY dealer "${dealer.toLocaleUpperCase("it")}" user "${fullName}" UNLOCK TOKEN`);
      setPhrase([
        "Hi, please send unlock code",
        "",
        `Full name: ${fullName}`,
        `Email address: ${email}`,
        "",
        `Brand: ${formattedBrand}`,
        `Dealer number for MFS: ${dealerCode}`,
        "Country: ITALY (IT380)",
        "Language: Italian (it050)",
      ].join("\n"));
    } else if (operation) {
      setPhrase(operation.phrase(Number(fields.get("first")), Number(fields.get("second"))));
    }

    setCopyStatus("");
  }

  async function copyResult(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(label.startsWith("Titolo") ? "Titolo copiato." : label === "Testo" ? "Testo copiato." : "Frase copiata.");
    } catch {
      setCopyStatus("Copia automatica non disponibile. Seleziona e copia il testo.");
    }
  }

  const resultGroups = title
    ? [
        { id: "first", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }] },
        { id: "second", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
      ]
    : [{ id: "single", fields: [{ label: "Frase generata", value: phrase }] }];

  return (
    <div
      data-reset-results={title ? "" : undefined}
      className={title ? "grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:text-sm" : undefined}
    >
      <div className="min-w-0">
        <fieldset className="space-y-2 group-has-[[data-reset-results]]:lg:space-y-1">
          <legend className="mb-3 font-semibold group-has-[[data-reset-results]]:lg:mb-1">Scegli un’operazione</legend>
          {choices.map((choice) => (
            <label
              key={choice}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#d8c8af] px-4 py-3 group-has-[[data-reset-results]]:lg:py-1.5 has-[:checked]:border-[#765937] has-[:checked]:bg-[#eee2ce]"
            >
              <input
                type="checkbox"
                className="size-4 accent-[#765937]"
                checked={choice === selected}
                onChange={() => {
                  setSelected(choice === selected ? null : choice);
                  clearResult();
                }}
              />
              {operationLabels[choice]}
            </label>
          ))}
        </fieldset>
        {selected && (
          <form
            key={selected}
            className="mt-7 space-y-4 border-t border-[#d8c8af] pt-6 group-has-[[data-reset-results]]:lg:mt-3 group-has-[[data-reset-results]]:lg:space-y-2 group-has-[[data-reset-results]]:lg:pt-3"
            onSubmit={generatePhrase}
            onChange={clearResult}
          >
            {selected === "reset" ? (
              <>
                <fieldset className="space-y-2 group-has-[[data-reset-results]]:lg:space-y-1">
                  <legend className="mb-2 font-medium">Marca</legend>
                  <div className="flex items-center gap-6">
                    {["Nissan", "Renault"].map((brand) => (
                      <label key={brand} className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="brand"
                          value={brand}
                          className="size-4 appearance-none rounded-sm border border-[#765937] checked:border-4 checked:bg-[#eee2ce]"
                          required
                        />
                        {brand}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {resetFields.map(({ name, label, type }) => (
                  <label key={name} className="block">
                    <span className="mb-1.5 block font-medium group-has-[[data-reset-results]]:lg:mb-0.5">{label}</span>
                    <input
                      className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-2.5 group-has-[[data-reset-results]]:lg:py-1"
                      name={name}
                      type={type}
                      onChange={({ currentTarget: input }) => {
                        if (name === "email") {
                          const formatted = input.value.toLocaleLowerCase("it");
                          if (input.value !== formatted) input.value = formatted;
                        } else if (name === "seller" || name === "sellerSurname" || name === "dealerCode") {
                          const formatted = name === "dealerCode" ? input.value.toLocaleUpperCase("it") : capitalizeName(input.value);
                          if (input.value === formatted) return;
                          const { selectionStart, selectionEnd } = input;
                          input.value = formatted;
                          input.setSelectionRange(selectionStart, selectionEnd);
                        }
                      }}
                      required
                    />
                  </label>
                ))}
              </>
            ) : operation && (
              <>
                <p className="text-sm text-[#685643]">Campi e calcoli dimostrativi.</p>
                {operation.fields.map((label, index) => (
                  <label key={label} className="block">
                    <span className="mb-1.5 block font-medium group-has-[[data-reset-results]]:lg:mb-0.5">{label}</span>
                    <input
                      className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-2.5 group-has-[[data-reset-results]]:lg:py-1"
                      name={index === 0 ? "first" : "second"}
                      type="number"
                      min={0}
                      max={999999}
                      step={1}
                      required
                    />
                  </label>
                ))}
              </>
            )}
            <button type="submit" className={primaryButton}>Genera frase</button>
          </form>
        )}
      </div>
      {phrase && (
        <div className={title ? "min-w-0 space-y-2" : "mt-6 space-y-4"}>
          {resultGroups.map(({ id, fields }) => (
            <section key={id} className="space-y-3 rounded-xl bg-[#eee2ce] p-4 group-has-[[data-reset-results]]:lg:space-y-1 group-has-[[data-reset-results]]:lg:p-2">
              {fields.map(({ label, value }) => (
                <div key={label} className="flex items-end gap-2">
                  <label className="block min-w-0 flex-1 font-semibold">
                    {label}
                    <textarea
                      className="mt-2 block w-full resize-y rounded-lg border border-[#ae9b81] bg-[#fffaf0] p-3 font-normal group-has-[[data-reset-results]]:lg:mt-0.5 group-has-[[data-reset-results]]:lg:px-2 group-has-[[data-reset-results]]:lg:py-1 group-has-[[data-reset-results]]:lg:leading-4"
                      value={value}
                      readOnly
                      rows={label === "Testo" ? 9 : label.startsWith("Titolo") ? 1 : 3}
                    />
                  </label>
                  <button
                    type="button"
                    className={primaryButton}
                    aria-label={label === "Frase generata" ? "Copia frase" : `Copia ${label.toLocaleLowerCase("it")}`}
                    onClick={() => copyResult(value, label)}
                  >
                    {label === "Frase generata" ? "Copia frase" : "Copia"}
                  </button>
                </div>
              ))}
              {id === "first" && (
                <dl className="space-y-0.5 border-l-2 border-[#ae9b81] pl-3 text-sm text-[#685643]">
                  <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">TASK</dd></div>
                  <div><dt className="inline font-semibold">Componente:</dt>{" "}<dd className="inline">PVF OKTA</dd></div>
                  <div><dt className="inline font-semibold">Direction:</dt>{" "}<dd className="inline">DSI</dd></div>
                  <div><dt className="inline font-semibold">On hold reason:</dt>{" "}<dd className="inline">External supplier</dd></div>
                </dl>
              )}
              {id === "second" && (
                <dl className="space-y-0.5 border-l-2 border-[#ae9b81] pl-3 text-sm text-[#685643]">
                  <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">TASK</dd></div>
                  <div><dt className="inline font-semibold">Priorità:</dt>{" "}<dd className="inline">P3</dd></div>
                  <div><dt className="inline font-semibold">Assegnatario:</dt>{" "}<dd className="inline">automatico</dd></div>
                  <div><dt className="inline font-semibold">User eMail Address:</dt>{" "}<dd className="inline break-words">list.teamwill-hd@mobilize-fs.com</dd></div>
                </dl>
              )}
            </section>
          ))}
          <p role="status" className="text-sm empty:hidden">{copyStatus}</p>
        </div>
      )}
    </div>
  );
}
