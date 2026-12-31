import { useEffect, useMemo, useRef, useState } from "react";
import { listSourcingPeople } from "../../portal/portalService";

// Admin / RM only: where this profile came from. The RM must pick one of
// Walk-in, Customer Care, BDM or Business Associate. For BDM / Associate a
// second, searchable dropdown lists the active people (name + ID); new
// joiners appear automatically.
//
// onStatusChange({ valid, checking }) lets the form block saving until the
// source (and person, when needed) is chosen.
const SOURCE_ROLE = {
  BDM: "SALES_CONSULTANT",
  BUSINESS_ASSOCIATE: "BUSINESS_ASSOCIATE",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-red-500";

const LeadSourceField = ({
  source,
  code,
  currentPerson = null,
  onSourceChange,
  onCodeChange,
  onStatusChange,
  error,
  allowSelf = false,
}) => {
  const needsPerson = source === "BDM" || source === "BUSINESS_ASSOCIATE";
  const kind = source === "BDM" ? "BDM" : "Business Associate";

  const [people, setPeople] = useState([]);
  const [loadingPeople, setLoadingPeople] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!needsPerson) return undefined;
    let ignore = false;
    setLoadingPeople(true);
    setLoadError("");
    listSourcingPeople(SOURCE_ROLE[source])
      .then((list) => !ignore && setPeople(list || []))
      .catch(() => !ignore && setLoadError(`Could not load the ${kind} list. Please try again.`))
      .finally(() => !ignore && setLoadingPeople(false));
    return () => {
      ignore = true;
    };
  }, [needsPerson, source, kind]);

  // The person already credited (editing) may have left; keep them choosable.
  const options = useMemo(() => {
    const list = [...people];
    if (
      currentPerson?.employeeCode &&
      currentPerson.role === SOURCE_ROLE[source] &&
      !list.some((item) => item.employeeCode === currentPerson.employeeCode)
    ) {
      list.push({ ...currentPerson, inactive: true });
    }
    return list;
  }, [people, currentPerson, source]);

  const selected = options.find((item) => item.employeeCode === code) || null;

  useEffect(() => {
    if (!source) onStatusChange?.({ valid: false, checking: false });
    else if (!needsPerson) onStatusChange?.({ valid: true, checking: false });
    else onStatusChange?.({ valid: Boolean(selected), checking: loadingPeople });
    // onStatusChange is a stable setter from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, needsPerson, selected, loadingPeople]);

  // Close the list when clicking elsewhere.
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const term = search.trim().toLowerCase();
  const filtered = term
    ? options.filter(
        (item) =>
          String(item.name || "").toLowerCase().includes(term) ||
          String(item.employeeCode || "").toLowerCase().includes(term),
      )
    : options;

  const choose = (item) => {
    onCodeChange(item.employeeCode);
    setSearch("");
    setOpen(false);
  };

  return (
    <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900">Lead / Source details</h3>
      <p className="mt-0.5 text-xs text-gray-500">
        Where did this profile come from? BDM and Business Associate leads count under that person in their
        performance and reports.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-800">
            Source <span className="text-red-500">*</span>
          </span>
          <select
            value={source}
            onChange={(event) => {
              onSourceChange(event.target.value);
              onCodeChange("");
              setSearch("");
            }}
            className={inputClass}
          >
            <option value="" disabled>
              Select source
            </option>
            {allowSelf ? <option value="SELF">Self (Website / App)</option> : null}
            <option value="WALK_IN">Walk-in</option>
            <option value="CUSTOMER_CARE">Customer Care</option>
            <option value="BDM">BDM</option>
            <option value="BUSINESS_ASSOCIATE">Business Associate</option>
          </select>
        </label>

        {needsPerson ? (
          <div className="block space-y-1" ref={boxRef}>
            <span className="text-sm font-medium text-gray-800">
              {kind} name &amp; ID <span className="text-red-500">*</span>
            </span>
            <div className="relative">
              <input
                type="text"
                value={open ? search : selected ? `${selected.name} (${selected.employeeCode})` : search}
                onFocus={() => {
                  setOpen(true);
                  setSearch("");
                }}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setOpen(true);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setOpen(false);
                  if (event.key === "Enter" && filtered.length === 1) {
                    event.preventDefault();
                    choose(filtered[0]);
                  }
                }}
                placeholder={loadingPeople ? "Loading..." : `Search ${kind} by name or ID`}
                className={`${inputClass} pr-8`}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setOpen((value) => !value)}
                className="absolute inset-y-0 right-0 px-2 text-gray-400"
                aria-label={`Show ${kind} list`}
              >
                ▾
              </button>
              {open ? (
                <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 text-sm shadow-lg">
                  {filtered.length ? (
                    filtered.map((item) => (
                      <li key={item.employeeCode}>
                        <button
                          type="button"
                          onClick={() => choose(item)}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left hover:bg-red-50 ${
                            item.employeeCode === code ? "bg-red-50 font-medium" : ""
                          }`}
                        >
                          <span>{item.name}</span>
                          <span className="text-xs text-gray-500">
                            {item.employeeCode}
                            {item.inactive ? " - inactive" : ""}
                          </span>
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="px-3 py-2 text-gray-500">
                      {loadingPeople ? "Loading..." : `No active ${kind} found`}
                    </li>
                  )}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {needsPerson && selected ? (
        <p className="mt-2 text-sm font-medium text-green-700">
          {selected.name} ({selected.employeeCode}) - {kind}
          {selected.inactive ? " (inactive)" : ""}
        </p>
      ) : null}
      {loadError ? <p className="mt-2 text-sm font-medium text-red-600">{loadError}</p> : null}
      {error ? <p className="mt-2 text-sm font-medium text-red-600">{error}</p> : null}
    </div>
  );
};

export default LeadSourceField;
