"use client";

import { useState, type FormEvent } from "react";

const brands = ["Renault", "Nissan"] as const;
type Brand = (typeof brands)[number];

const nissanTicketText = `Salve,

le token vanno richieste tramite Nages direttamente a Nissan.

Se invece si tratta di interventi, richieste o malfunzionamenti su un'utenza La preghiamo di inserire lo zone manager in copia e indicarci:

- Nome
- Cognome
- Indirizzo e-mail
- Ruolo per l'accesso a Matrix (venditore, capo vendite)
- Ruolo per l'accesso a PartnerSpace (Basic, Advanced, Premium, Top Premium)

Grazie
Distinti saluti`;

const operationLabels = {
  newToken: "nuova token",
  reset: "reset token",
  resend: "reinvio credenziali",
};

type Operation = keyof typeof operationLabels;

const dealerFields = [
  { name: "dealer", label: "Nome concessionaria", type: "text" },
  { name: "dealerCode", label: "Codice dealer MFS (NSI 4-14-1-1)", type: "text" },
  { name: "seller", label: "Nome venditore", type: "text" },
  { name: "sellerSurname", label: "Cognome venditore", type: "text" },
  { name: "email", label: "E-mail venditore", type: "email" },
];

const emptyDealerValues: Partial<Record<string, string>> = Object.fromEntries(
  dealerFields.map(({ name }) => [name, ""]),
);

const renaultFields = [
  { name: "matrixRoles", label: "Ruoli Matrix", type: "text" },
  { name: "partnerSpaceRoles", label: "Ruolo PartnerSpace", type: "text" },
  { name: "address", label: "Indirizzo", type: "text" },
];

const choices = Object.keys(operationLabels) as Operation[];

const primaryButton =
  "cursor-pointer disabled:cursor-not-allowed rounded-lg bg-[#514031] px-4 py-2.5 font-semibold text-white group-has-[[data-reset-results]]:lg:px-3 group-has-[[data-reset-results]]:lg:py-1.5 hover:bg-[#3b2e23]";

function capitalizeName(value: string) {
  return value.replace(/^(\s*)(\S)(.*)$/u, (_, spaces: string, initial: string, rest: string) =>
    spaces + initial.toLocaleUpperCase("it") + rest.toLocaleLowerCase("it"),
  );
}

function capitalizeContactName(value: string) {
  return value.replace(/\S+/gu, (word) => capitalizeName(word));
}

export default function TokenForm() {
  const [selected, setSelected] = useState<Operation | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [dealerValues, setDealerValues] = useState(emptyDealerValues);
  const [formVersion, setFormVersion] = useState(0);
  const [firstTitle, setFirstTitle] = useState("");
  const [title, setTitle] = useState("");
  const [phrase, setPhrase] = useState("");
  const [askingInfo, setAskingInfo] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const isNewToken = selected === "newToken";

  function clearResult() {
    setFirstTitle("");
    setTitle("");
    setPhrase("");
    setCopyStatus("");
  }

  function clearAllFields() {
    setDealerValues(emptyDealerValues);
    setSelectedBrand(null);
    setFormVersion((version) => version + 1);
    setAskingInfo(false);
    clearResult();
  }

  function generatePhrase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();


    if (askingInfo) return;
    const fields = new FormData(event.currentTarget);
    if (selected === "reset" || selected === "resend") {
      const isResend = selected === "resend";
      const brand = String(fields.get("brand"));
      const dealer = String(fields.get("dealer")).trim();
      const seller = String(fields.get("seller")).trim();
      const sellerSurname = String(fields.get("sellerSurname")).trim();
      const email = String(fields.get("email")).trim();
      const dealerCode = String(fields.get("dealerCode")).trim();
      const formattedName = capitalizeName(seller);
      const fullName = `${formattedName} ${sellerSurname.toLocaleUpperCase("it")}`;
      const formattedBrand = brand.toLocaleUpperCase("it");
      const formattedDealer = dealer.toLocaleUpperCase("it");
      const internalAction = isResend ? "REINVIO CREDENZIALI" : "RESET TOKEN";
      const mfsAction = isResend ? "SEND CREDENTIALS" : "UNLOCK TOKEN";
      setFirstTitle(`${dealerCode.slice(-5)} - ${formattedDealer} - ${internalAction}`);
      setTitle(`${formattedBrand} ITALY dealer "${formattedDealer}" user "${fullName}" ${mfsAction}`);
      setPhrase([
        isResend ? "Hi, please send credentials to" : "Hi, please send unlock code",
        "",
        `Full name: ${fullName}`,
        `Email address: ${email}`,
        ...(!isResend ? [""] : []),
        `Brand: ${formattedBrand}`,
        `Dealer number for MFS: ${dealerCode}`,
        "Country: ITALY (IT380)",
        "Language: Italian (it050)",
      ].join("\n"));
    } else if (isNewToken && selectedBrand === "Renault") {
      const dealer = String(fields.get("dealer")).trim();
      const dealerSuffix = String(fields.get("dealerCode")).trim().slice(-5).toLocaleUpperCase("it");
      const seller = capitalizeName(String(fields.get("seller")).trim());
      const surname = String(fields.get("sellerSurname")).trim().toLocaleUpperCase("it");
      setFirstTitle(`${dealerSuffix} - ${dealer.toLocaleUpperCase("it")} - CENSIMENTO UTENTI OKTA`);
      setTitle(`MFS WHITELABEL ITALY Partner "${dealer.toLocaleUpperCase("it")}" user "${seller} ${surname}" (New User)`);
      const email = String(fields.get("email")).trim();
      const dealerCode = String(fields.get("dealerCode")).trim();
      const partnerSpaceRoles = String(fields.get("partnerSpaceRoles")).trim();
      const matrixRoles = String(fields.get("matrixRoles"))
        .trim()
        .replace(/(,\s*)(\p{L})/gu, (_, separator: string, initial: string) => separator + initial.toLocaleUpperCase("it"))
        .replace(/\blld\b/gi, "LLD");
      const address = String(fields.get("address")).trim();
      const contactPerson = capitalizeContactName(String(fields.get("contactPerson")).trim());
      const phone = String(fields.get("phone")).trim();
      setPhrase([
        "Hi",
        "please create new user in MFS RENAULT IT entity with the following informations:",
        "",
        `Full name: ${seller} ${surname}`,
        "",
        `Email address: ${email}`,
        "Brand: RENAULT",
        `Dealer number for MFS: ${dealerCode}`,
        "Country: ITALY (IT/380)",
        "Language: Italian (it/050)",
        "",
        "Role(s):",
        "",
        `PARTNER SPACE - ${partnerSpaceRoles}`,
        `PVF Matrix - ${matrixRoles}`,
        "",
        "Token NEEDED",
        "",
        `Address: ${address}`,
        `Contact person: ${contactPerson} - tel: ${phone}`,
      ].join("\n"));
    } else if (isNewToken && selectedBrand === "Nissan") {
      const dealer = String(fields.get("dealer")).trim();
      const dealerCode = String(fields.get("dealerCode")).trim();
      setFirstTitle(`${dealerCode} - ${dealer.toLocaleUpperCase("it")} - TOKEN NISSAN`);
      setPhrase(nissanTicketText);
    }

    setCopyStatus("");
  }

  const infoFields = (
    isNewToken && selectedBrand === "Nissan"
      ? [{ name: "dealerCode", label: "Codice dealer (5 cifre)" }]
      : isNewToken
        ? [...dealerFields, ...renaultFields]
        : dealerFields
  ).filter(({ name }) => name !== "dealer");

  function requestInfo(form: HTMLFormElement | null) {
    if (!askingInfo) {
      setAskingInfo(true);
      setCopyStatus("");
      return;
    }
    if (!form) return;

    const knownFields = new Set(new FormData(form).getAll("knownInfo"));
    const missingFields = infoFields.filter(({ name }) => {
      if (name === "sellerSurname") return false;
      if (name === "seller") return !knownFields.has("seller") || !knownFields.has("sellerSurname");
      return !knownFields.has(name);
    });
    setAskingInfo(false);
    setPhrase(missingFields.length ? [
      "Salve,",
      "",
      "La preghiamo di indicare quanto segue:",
      "",
      ...missingFields.map(({ name, label }) => {
        if (name === "seller") return "Nome e cognome venditore -";
        if (name === "dealerCode") return "Codice concessionaria -";
        if (name === "address") return "Indirizzo fisico concessionaria -";
        if (name === "partnerSpaceRoles") return `${label} (Basic, Advanced, Premium, Top Premium) -`;
        return `${label} -`;
      }),
      "",
      "",
      "Grazie",
    ].join("\n") : "");
    setCopyStatus(missingFields.length ? "" : "Tutte le informazioni sono già disponibili.");
  }

  async function copyResult(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(label.startsWith("Titolo") ? "Titolo copiato." : label === "Testo" ? "Testo copiato." : "Frase copiata.");
    } catch {
      setCopyStatus("Copia automatica non disponibile. Seleziona e copia il testo.");
    }
  }

  const resultGroups = !isNewToken
    ? [
        { id: "first", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }] },
        { id: "second", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
      ]
    : selectedBrand === "Nissan"
      ? [{ id: "nissan", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }, { label: "Testo", value: phrase }] }]
      : selectedBrand === "Renault"
        ? [
            { id: "renault", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }] },
            { id: "renaultMfs", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
          ]
        : [];

  return (
    <div
      data-reset-results=""
      className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:text-sm"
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
                  setAskingInfo(false);
                  clearResult();
                }}
              />
              {operationLabels[choice]}
            </label>
          ))}
        </fieldset>
        {["dealer", "newToken"].map((form) => (
          <form
            key={`${form}-${formVersion}`}
            hidden={selected === null || (form === "newToken") !== isNewToken}
            className="mt-7 space-y-4 border-t border-[#d8c8af] pt-6 group-has-[[data-reset-results]]:lg:mt-3 group-has-[[data-reset-results]]:lg:space-y-2 group-has-[[data-reset-results]]:lg:pt-3"
            onSubmit={generatePhrase}
          >
            <div hidden={askingInfo} onChange={clearResult} className="space-y-4 group-has-[[data-reset-results]]:lg:space-y-2">
              {form === "dealer" ? (
                <>
                  <fieldset className="space-y-2 group-has-[[data-reset-results]]:lg:space-y-1">
                    <legend className="mb-2 font-medium">Marca</legend>
                    <div className="flex items-center gap-6">
                      {([brands[1], brands[0]] as const).map((brand) => (
                        <label key={brand} className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="brand"
                            value={brand}
                            checked={selectedBrand === brand}
                            onChange={() => setSelectedBrand(brand)}
                            className="size-4 appearance-none rounded-sm border border-[#765937] checked:border-4 checked:bg-[#eee2ce]"
                            required
                          />
                          {brand}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              ) : (
                <>
                  <fieldset className="space-y-2">
                    <legend className="mb-2 font-medium">Marca</legend>
                    <div className="flex items-center gap-6">
                      {brands.map((brand) => (
                        <label key={brand} className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="brand"
                            value={brand}
                            checked={selectedBrand === brand}
                            onChange={() => setSelectedBrand(brand)}
                            className="size-4 appearance-none rounded-sm border border-[#765937] checked:border-4 checked:bg-[#eee2ce]"
                            required
                          />
                          {brand}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset hidden={selectedBrand !== "Nissan"} disabled={selectedBrand !== "Nissan"} className="space-y-2">
                    <label className="block">
                      <span className="mb-0.5 block font-medium">Nome concessionaria</span>
                      <input
                        className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-1"
                        name="dealer"
                        value={dealerValues.dealer}
                        onChange={({ currentTarget: input }) => {
                          const formatted = capitalizeName(input.value);
                          setDealerValues((values) => ({ ...values, dealer: formatted }));
                          if (formatted === input.value) return;
                          const { selectionStart, selectionEnd } = input;
                          input.value = formatted;
                          input.setSelectionRange(selectionStart, selectionEnd);
                        }}
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-0.5 block font-medium">Codice dealer (5 cifre)</span>
                      <input
                        className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-1"
                        name="dealerCode"
                        inputMode="numeric"
                        pattern="[0-9]{5}"
                        maxLength={5}
                        required
                      />
                    </label>
                  </fieldset>
                </>
              )}
              <fieldset
                hidden={form === "newToken" && selectedBrand !== "Renault"}
                disabled={form === "newToken" && selectedBrand !== "Renault"}
                className="space-y-2"
              >
                {(form === "newToken" ? [...dealerFields, ...renaultFields] : dealerFields).map(({ name, label, type }) => (
                  <label key={name} className="block sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-3">
                    <span className="mb-1.5 block font-medium group-has-[[data-reset-results]]:lg:mb-0.5">{label}</span>
                    <input
                      className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-2.5 group-has-[[data-reset-results]]:lg:py-1"
                      name={name}
                      type={type}
                      value={dealerValues[name]}
                      onChange={({ currentTarget: input }) => {
                        let formatted = capitalizeName(input.value);
                        if (name === "email") formatted = input.value.toLocaleLowerCase("it");
                        if (name === "dealerCode") formatted = input.value.toLocaleUpperCase("it");
                        if (name === "partnerSpaceRoles") formatted = capitalizeContactName(input.value);

                        if (name in emptyDealerValues) {
                          setDealerValues((values) => ({ ...values, [name]: formatted }));
                        }
                        if (input.value !== formatted) {
                          const { selectionStart, selectionEnd } = input;
                          input.value = formatted;
                          if (selectionStart !== null && selectionEnd !== null) {
                            input.setSelectionRange(selectionStart, selectionEnd);
                          }
                        }
                      }}
                      required
                    />
                  </label>
                ))}
                {form === "newToken" && (
                  <fieldset className="relative pl-4 sm:pl-0">
                    <legend className="mb-1.5 font-medium italic sm:absolute sm:left-0 sm:top-1">Contatto conc:</legend>
                    <div className="space-y-2 sm:ml-[22%]">
                      <label className="grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] items-center gap-3">
                        <span className="font-medium">Nome</span>
                        <input
                          className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-1"
                          name="contactPerson"
                          onChange={({ currentTarget: input }) => {
                            const formatted = capitalizeContactName(input.value);
                            if (formatted === input.value) return;
                            const { selectionStart, selectionEnd } = input;
                            input.value = formatted;
                            input.setSelectionRange(selectionStart, selectionEnd);
                          }}
                          required
                        />
                      </label>
                      <label className="grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] items-center gap-3">
                        <span className="font-medium">Telefono</span>
                        <input className="w-full rounded-lg border border-[#ae9b81] bg-white px-3 py-1" name="phone" type="tel" required />
                      </label>
                    </div>
                  </fieldset>
                )}
              </fieldset>
            </div>
            {askingInfo && (
              <fieldset className="space-y-2">
                <legend className="mb-2 font-medium">Seleziona le informazioni che hai già</legend>
                {infoFields.map(({ name, label }) => (
                  <label key={name} className="flex cursor-pointer items-center gap-3">
                    <input type="checkbox" name="knownInfo" value={name} className="size-4 accent-[#765937]" />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={askingInfo || (form === "newToken" && selectedBrand === null)} className={primaryButton + " disabled:opacity-50"}>Genera Ticket</button>
              <button type="button" onClick={clearAllFields} className="cursor-pointer rounded-lg border border-[#ae9b81] px-3 py-1.5 font-semibold hover:bg-[#eee2ce]">
                Svuota Campi
              </button>
              {form === "newToken" && selectedBrand === "Renault" && (
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-[#ae9b81] px-3 py-1.5 font-semibold hover:bg-[#eee2ce]"
                  disabled={askingInfo}
                  onClick={({ currentTarget }) => {
                    const fields = currentTarget.form?.elements;
                    setDealerValues((values) => ({ ...values, seller: "", sellerSurname: "", email: "" }));
                    for (const name of ["matrixRoles", "partnerSpaceRoles"]) {
                      const input = fields?.namedItem(name);
                      if (input instanceof HTMLInputElement) input.value = "";
                    }
                    clearResult();
                  }}
                >
                  Altro venditore
                </button>
              )}
              <button
                type="button"
                aria-pressed={askingInfo}
                disabled={form === "newToken" && selectedBrand === null}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${askingInfo ? "border-[#b68726] bg-[#f7d66c]" : "border-[#ae9b81] hover:bg-[#eee2ce]"}`}
                onClick={({ currentTarget }) => requestInfo(currentTarget.form)}
              >
                Chiedi Info
              </button>
            </div>
          </form>
        ))}
      </div>
      <div className="min-w-0 space-y-2">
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
                    rows={label === "Testo" ? (id === "renaultMfs" ? 20 : id === "nissan" ? 16 : 9) : label.startsWith("Titolo") ? 1 : 3}
                  />
                </label>
                <button
                  type="button"
                  className={primaryButton + " disabled:opacity-50"}
                  disabled={!value}
                  aria-label={label === "Frase generata" ? "Copia frase" : `Copia ${label.toLocaleLowerCase("it")}`}
                  onClick={() => copyResult(value, label)}
                >
                  {label === "Frase generata" ? "Copia frase" : "Copia"}
                </button>
              </div>
            ))}
            {(id === "first" || id === "nissan" || id === "renault") && (
              <dl className={`border-l-2 border-[#ae9b81] pl-3 text-sm text-[#685643] ${id === "renault" ? "grid grid-cols-2 gap-x-4 gap-y-0.5" : "space-y-0.5"}`}>
                <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">TASK</dd></div>
                <div><dt className="inline font-semibold">Componente:</dt>{" "}<dd className="inline">PVF OKTA</dd></div>
                <div><dt className="inline font-semibold">Direction:</dt>{" "}<dd className="inline">DSI</dd></div>
                {id === "first" && <div><dt className="inline font-semibold">On hold reason:</dt>{" "}<dd className="inline">External supplier</dd></div>}
                {id === "renault" && <div><dt className="inline font-semibold">On HOLD:</dt>{" "}<dd className="inline">Extern</dd></div>}
              </dl>
            )}
            {id === "renaultMfs" && (
              <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-x-4 gap-y-0.5 border-l-2 border-[#ae9b81] pl-3 text-sm text-[#685643]">
                <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">Task</dd></div>
                <div><dt className="inline font-semibold">Priorità:</dt>{" "}<dd className="inline">P3</dd></div>
                <div><dt className="inline font-semibold">User eMail Address:</dt>{" "}<dd className="inline break-words">list.teamwill-hd@mobilize-fs.com</dd></div>
                <div><dt className="inline font-semibold">Assegnatario:</dt>{" "}<dd className="inline">vuoto</dd></div>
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
    </div>
  );
}
