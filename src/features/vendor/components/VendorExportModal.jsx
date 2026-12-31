import { useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import Button from "../../../components/ui/Button";

const VENDOR_CATEGORY_OPTIONS = [
  "Photography",
  "Beautician",
  "Wedding Services",
  "Catering",
  "Wedding Planner",
  "Marriage Hall",
];

const initialFilters = {
  search: "",
  serviceCategory: "",
  isActive: "",
  location: "",
  contactNumber: "",
  minExperience: "",
  maxExperience: "",
  hasImage: "",
  hasPortfolio: "",
  createdFrom: "",
  createdTo: "",
};

const inputClass =
  "h-9 w-full rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

const Field = ({ label, children }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    {children}
  </label>
);

const TextInput = ({ label, name, value, onChange, type = "text", placeholder = "" }) => (
  <Field label={label}>
    <input className={inputClass} name={name} value={value} onChange={onChange} type={type} placeholder={placeholder} />
  </Field>
);

const SelectInput = ({ label, name, value, onChange, options = [], placeholder = "All" }) => (
  <Field label={label}>
    <select className={inputClass} name={name} value={value} onChange={onChange}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </Field>
);

const toOptions = (values = []) => values.map((value) => ({ label: value, value }));

const yesNoOptions = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const VendorExportModal = ({ open, onClose, onExport, exporting, quickFilters = {}, search = "" }) => {
  const [filters, setFilters] = useState({
    ...initialFilters,
    ...quickFilters,
    search,
  });

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3" onMouseDown={onClose}>
      <section
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Export Vendors</h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">Export vendors with service, status, location, and date filters.</p>
          </div>
          <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose}>
            <FiX size={20} />
          </button>
        </header>

        <div className="grid gap-3 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput label="Search" name="search" value={filters.search} onChange={handleChange} placeholder="Name, location, contact" />
          <SelectInput label="Category" name="serviceCategory" value={filters.serviceCategory} onChange={handleChange} options={toOptions(VENDOR_CATEGORY_OPTIONS)} />
          <SelectInput
            label="Status"
            name="isActive"
            value={filters.isActive}
            onChange={handleChange}
            options={[
              { label: "Active", value: "true" },
              { label: "Inactive", value: "false" },
            ]}
          />
          <TextInput label="Location" name="location" value={filters.location} onChange={handleChange} />
          <TextInput label="Contact" name="contactNumber" value={filters.contactNumber} onChange={handleChange} />
          <TextInput label="Min Experience" name="minExperience" value={filters.minExperience} onChange={handleChange} type="number" />
          <TextInput label="Max Experience" name="maxExperience" value={filters.maxExperience} onChange={handleChange} type="number" />
          <SelectInput label="Has Image" name="hasImage" value={filters.hasImage} onChange={handleChange} options={yesNoOptions} />
          <SelectInput label="Has Portfolio" name="hasPortfolio" value={filters.hasPortfolio} onChange={handleChange} options={yesNoOptions} />
          <TextInput label="Created From" name="createdFrom" value={filters.createdFrom} onChange={handleChange} type="date" />
          <TextInput label="Created To" name="createdTo" value={filters.createdTo} onChange={handleChange} type="date" />
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="secondary" onClick={() => setFilters(initialFilters)} className="h-9 rounded-md px-3 text-xs">
            Reset Export Filters
          </Button>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="button" variant="secondary" onClick={onClose} className="h-9 rounded-md px-3 text-xs">
              Cancel
            </Button>
            <Button type="button" onClick={() => onExport(filters)} disabled={exporting} className="h-9 gap-1.5 rounded-md px-3 text-xs">
              <FiDownload /> {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        </footer>
      </section>
    </div>
  );
};

export default VendorExportModal;
