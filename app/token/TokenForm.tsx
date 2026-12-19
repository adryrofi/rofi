"use client";

import { useState, type FormEvent } from "react";

const brands = ["Renault", "Nissan"] as const;
type Brand = (typeof brands)[number];

const operationLabels = {
  newToken: "Nuova Utenza (no need token)",
  newTokenWithToken: "Nuova Utenza + Token",
  reset: "Reset Utenza",
  resend: "Reinvio Credenziali",
  addRole: "Aggiungi Ruolo",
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

const newUserFields = [
  { name: "matrixRoles", label: "Ruoli Matrix", type: "text" },
  { name: "partnerSpaceRoles", label: "Ruolo PartnerSpace", type: "text" },
  { name: "address", label: "Indirizzo", type: "text" },
];

const addRoleFields = [
  { name: "matrixRoles", label: "Ruoli PVF Matrix", type: "text" },
  { name: "partnerSpaceRoles", label: "Ruoli Partnerspace", type: "text" },
];

const choices = Object.keys(operationLabels) as Operation[];

const primaryButton =
  "cursor-pointer disabled:cursor-not-allowed rounded-lg bg-[#06442c] px-4 py-2.5 font-semibold text-white group-has-[[data-reset-results]]:lg:px-3 group-has-[[data-reset-results]]:lg:py-1.5 hover:bg-[#15583a]";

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
  const [nissanInfoText, setNissanInfoText] = useState<string | null>(null);
  const [askingInfo, setAskingInfo] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const needsToken = selected === "newTokenWithToken";
  const isNewToken = selected === "newToken" || needsToken;

  function clearResult() {
    setFirstTitle("");
    setTitle("");
    setPhrase("");
    setNissanInfoText(null);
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
    setNissanInfoText(null);
    const fields = new FormData(event.currentTarget);
    if (selected === "reset" || selected === "resend" || selected === "addRole") {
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
      const titlePrefix = brand === "Renault" ? "MFS WHITELABEL" : formattedBrand;
      if (selected === "addRole") {
        setFirstTitle(`${dealerCode.slice(-5)} - ${formattedDealer} - CENSIMENTO UTENTI PVF OKTA`);
        const partnerSpaceRoles = String(fields.get("partnerSpaceRoles")).trim();
        const matrixRoles = String(fields.get("matrixRoles")).trim();
        setTitle(`${titlePrefix} ITALY dealer "${formattedDealer}" user "${fullName}" (Add Role)`);
        setPhrase([
          "Hi",
          "please add role",
          "",
          `Full name: ${fullName}`,
          "",
          `Email address: ${email}`,
          `Brand: ${formattedBrand}`,
          `Dealer number for MFS: ${dealerCode}`,
          "Country: ITALY (IT/380)",
          "Language: Italian (it/050)",
          "",
          "Role(s):",
          "",
          `PARTNER SPACE - ${partnerSpaceRoles}`,
          `PVF Matrix - ${matrixRoles}`,
          "",
          "Token NOT NEEDED",
        ].join("\n"));
        setCopyStatus("");
        return;
      }

      const internalAction = isResend ? "REINVIO CREDENZIALI" : "RESET TOKEN";
      const mfsAction = isResend ? "SEND CREDENTIALS" : "UNLOCK TOKEN";
      setFirstTitle(`${dealerCode.slice(-5)} - ${formattedDealer} - ${internalAction}`);
      setTitle(`${titlePrefix} ITALY dealer "${formattedDealer}" user "${fullName}" ${mfsAction}`);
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
    } else if (isNewToken && selectedBrand) {
      const isNissan = selectedBrand === "Nissan";
      const dealer = String(fields.get("dealer")).trim().toLocaleUpperCase("it");
      const dealerCode = String(fields.get("dealerCode")).trim();
      const seller = capitalizeName(String(fields.get("seller")).trim());
      const surname = String(fields.get("sellerSurname")).trim().toLocaleUpperCase("it");
      const fullName = `${seller} ${surname}`;
      const brand = selectedBrand.toLocaleUpperCase("it");
      setFirstTitle(isNissan
        ? `${dealerCode.slice(-5)} - ${dealer} - CENSIMENTO UTENTI OKTA`
        : `${dealerCode.slice(-5).toLocaleUpperCase("it")} - ${dealer} - CENSIMENTO UTENTI OKTA`);
      setTitle(isNissan
        ? `NISSAN ITALY dealer "${dealer}" user "${fullName}" (New User)`
        : `MFS WHITELABEL ITALY Partner "${dealer}" user "${fullName}" (New User)`);

      const email = String(fields.get("email")).trim();
      const partnerSpaceRoles = String(fields.get("partnerSpaceRoles")).trim();
      const matrixRoles = String(fields.get("matrixRoles"))
        .trim()
        .replace(/(,\s*)(\p{L})/gu, (_, separator: string, initial: string) => separator + initial.toLocaleUpperCase("it"))
        .replace(/\blld\b/gi, "LLD");
      const address = String(fields.get("address") ?? "").trim();
      const contactPerson = capitalizeContactName(String(fields.get("contactPerson")).trim());
      const phone = String(fields.get("phone")).trim();
      const contactLine = `Contact person: ${contactPerson} - tel: ${phone}`;
      const tokenRequirement = needsToken ? "Token NEEDED" : "Token NOT NEEDED";
      const contactDetails = [...(needsToken ? [`Address: ${address}`] : []), contactLine];
      const closing = isNissan
        ? [...contactDetails, "", tokenRequirement]
        : [tokenRequirement, "", ...contactDetails];
      const entity = isNissan ? "NISSAN ITALY" : "MFS WHITELABEL";

      setPhrase([
        "Hi",
        `please create new user in ${entity} entity with the following informations:`,
        "",
        `Full name: ${fullName}`,
        "",
        `Email address: ${email}`,
        `Brand: ${brand}`,
        `Dealer number for MFS: ${dealerCode}`,
        "Country: ITALY (IT/380)",
        "Language: Italian (it/050)",
        "",
        "Role(s):",
        "",
        `PARTNER SPACE - ${partnerSpaceRoles}`,
        `PVF Matrix - ${matrixRoles}`,
        "",
        ...closing,
      ].join("\n"));
    }

    setCopyStatus("");
  }

  const extraInfoFields = isNewToken ? newUserFields : selected === "addRole" ? addRoleFields : [];
  const infoFields = [...dealerFields, ...extraInfoFields]
    .filter(({ name }) => name !== "dealer" && (needsToken || name !== "address"));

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
    const requestText = missingFields.length ? [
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
    ].join("\n") : "";
    if (isNewToken && selectedBrand === "Nissan") {
      setNissanInfoText(requestText);
    } else {
      setPhrase(requestText);
    }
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

  const showNissanInfo = askingInfo || nissanInfoText !== null;
  const resultGroups = !isNewToken
    ? [
        { id: "first", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }] },
        { id: "second", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
      ]
    : selectedBrand === "Nissan"
      ? [
          {
            id: "nissan",
            fields: [
              { label: "Titolo Jira interna MISD", value: firstTitle },
              ...(showNissanInfo ? [{ label: "Testo", value: nissanInfoText ?? "" }] : []),
            ],
          },
          ...(showNissanInfo ? [] : [
            { id: "newUserMfs", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
          ]),
        ]
      : selectedBrand === "Renault"
        ? [
            { id: "renault", fields: [{ label: "Titolo Jira interna MISD", value: firstTitle }] },
            { id: "newUserMfs", fields: [{ label: "Titolo Jira MFSHD", value: title }, { label: "Testo", value: phrase }] },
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
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#bad6c7] px-4 py-3 group-has-[[data-reset-results]]:lg:py-1.5 has-[:checked]:border-[#23734f] has-[:checked]:bg-[#dff1e6]"
            >
              <input
                type="checkbox"
                className="size-4 accent-[#23734f]"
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
            className="mt-7 space-y-4 border-t border-[#bad6c7] pt-6 group-has-[[data-reset-results]]:lg:mt-3 group-has-[[data-reset-results]]:lg:space-y-2 group-has-[[data-reset-results]]:lg:pt-3"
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
                            className="size-4 appearance-none rounded-sm border border-[#23734f] checked:border-4 checked:bg-[#dff1e6]"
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
                            className="size-4 appearance-none rounded-sm border border-[#23734f] checked:border-4 checked:bg-[#dff1e6]"
                            required
                          />
                          {brand}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}
              <fieldset
                hidden={form === "newToken" && selectedBrand === null}
                disabled={form === "newToken" && selectedBrand === null}
                className="space-y-2"
              >
                {[...dealerFields, ...(form === "newToken" ? newUserFields : addRoleFields)].map(({ name, label, type }) => (
                  <label key={name} className={(name === "address" && !needsToken) || (form === "dealer" && selected !== "addRole" && addRoleFields.some((field) => field.name === name)) ? "hidden" : "block sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-3"}>
                    <span className="mb-1.5 block font-medium group-has-[[data-reset-results]]:lg:mb-0.5">{label}</span>
                    <input
                      className="w-full rounded-lg border border-[#79a08d] bg-white px-3 py-2.5 group-has-[[data-reset-results]]:lg:py-1"
                      name={name}
                      type={type}
                      disabled={(name === "address" && !needsToken) || (form === "dealer" && selected !== "addRole" && addRoleFields.some((field) => field.name === name))}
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
                          className="w-full rounded-lg border border-[#79a08d] bg-white px-3 py-1"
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
                        <input className="w-full rounded-lg border border-[#79a08d] bg-white px-3 py-1" name="phone" type="tel" required />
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
                    <input type="checkbox" name="knownInfo" value={name} className="size-4 accent-[#23734f]" />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={askingInfo || (form === "newToken" && selectedBrand === null)} className={primaryButton + " disabled:opacity-50"}>Genera Ticket</button>
              <button type="button" onClick={clearAllFields} className="cursor-pointer rounded-lg border border-[#79a08d] px-3 py-1.5 font-semibold hover:bg-[#dff1e6]">
                Svuota Campi
              </button>
              {form === "newToken" && selectedBrand !== null && (
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-[#79a08d] px-3 py-1.5 font-semibold hover:bg-[#dff1e6]"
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
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${askingInfo ? "border-[#b68726] bg-[#f7d66c]" : "border-[#79a08d] hover:bg-[#dff1e6]"}`}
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
          <section key={id} className="space-y-3 rounded-xl bg-[#dff1e6] p-4 group-has-[[data-reset-results]]:lg:space-y-1 group-has-[[data-reset-results]]:lg:p-2">
            {fields.map(({ label, value }) => (
              <div key={label} className="flex items-end gap-2">
                <label className="block min-w-0 flex-1 font-semibold">
                  {label}
                  <textarea
                    className="mt-2 block w-full resize-y rounded-lg border border-[#79a08d] bg-[#ffffff] p-3 font-normal group-has-[[data-reset-results]]:lg:mt-0.5 group-has-[[data-reset-results]]:lg:px-2 group-has-[[data-reset-results]]:lg:py-1 group-has-[[data-reset-results]]:lg:leading-4"
                    value={value}
                    readOnly
                    rows={label === "Testo" ? (id === "newUserMfs" ? 20 : id === "nissan" ? 16 : selected === "addRole" && value ? value.split("\n").length : 9) : label.startsWith("Titolo") ? 1 : 3}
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
              <dl className={`border-l-2 border-[#79a08d] pl-3 text-sm text-[#315446] ${id === "renault" ? "grid grid-cols-2 gap-x-4 gap-y-0.5" : "space-y-0.5"}`}>
                <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">TASK</dd></div>
                <div><dt className="inline font-semibold">Componente:</dt>{" "}<dd className="inline">PVF OKTA</dd></div>
                <div><dt className="inline font-semibold">Direction:</dt>{" "}<dd className="inline">DSI</dd></div>
                {id === "first" && <div><dt className="inline font-semibold">On hold reason:</dt>{" "}<dd className="inline">External supplier</dd></div>}
                {id === "renault" && <div><dt className="inline font-semibold">On HOLD:</dt>{" "}<dd className="inline">Extern</dd></div>}
              </dl>
            )}
            {id === "newUserMfs" && (
              <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-x-4 gap-y-0.5 border-l-2 border-[#79a08d] pl-3 text-sm text-[#315446]">
                <div><dt className="inline font-semibold">Tipo:</dt>{" "}<dd className="inline">Task</dd></div>
                <div><dt className="inline font-semibold">Priorità:</dt>{" "}<dd className="inline">P3</dd></div>
                <div><dt className="inline font-semibold">User eMail Address:</dt>{" "}<dd className="inline break-words">list.teamwill-hd@mobilize-fs.com</dd></div>
                <div><dt className="inline font-semibold">Assegnatario:</dt>{" "}<dd className="inline">vuoto</dd></div>
              </dl>
            )}
            {id === "second" && (
              <dl className="space-y-0.5 border-l-2 border-[#79a08d] pl-3 text-sm text-[#315446]">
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
