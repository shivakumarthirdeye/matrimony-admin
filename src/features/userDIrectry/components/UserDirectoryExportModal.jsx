import { useMemo, useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";
import Button from "../../../components/ui/Button";

const STATUS_OPTIONS = ["PENDING", "ACTIVE", "REJECTED", "BLOCKED", "DELETED"];
const ONBOARDING_OPTIONS = [
  "BASIC_DONE",
  "DETAILS_DONE",
  "PARTNER_PREFERENCE_DONE",
  "OTP_SENT",
  "OTP_VERIFIED",
  "MPIN_CREATED",
  "PROFILE_PHOTO_UPLOADED",
  "AADHAAR_UPLOADED",
  "IN_REVIEW",
  "REJECTED",
  "COMPLETED",
];
const GENDER_OPTIONS = ["MALE", "FEMALE", "OTHER"];
const MARITAL_OPTIONS = ["NEVER_MARRIED", "DIVORCED", "WIDOWED", "AWAITING_DIVORCE"];
const PROFILE_FOR_OPTIONS = [
  "Myself",
  "My Son",
  "My Daughter",
  "My Brother",
  "My Sister",
  "My Relative",
  "My Friend",
];
const RESIDENCE_OPTIONS = ["INDIA", "NRI"];
const EMPLOYMENT_OPTIONS = ["GOVERNMENT", "PRIVATE", "BUSINESS", "SELF_EMPLOYED", "NOT_WORKING"];
const VERIFICATION_OPTIONS = ["NOT_SUBMITTED", "PENDING", "VERIFIED", "REJECTED"];
const YES_NO_OPTIONS = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const toOptions = (values = []) => values.map((value) => ({ label: value, value }));

const initialExportFilters = {
  search: "",
  status: "",
  onboardingStep: "",
  createdSource: "",
  isMobileVerified: "",
  gender: "",
  minAge: "",
  maxAge: "",
  profileFor: "",
  maritalStatus: "",
  religion: "",
  caste: "",
  subCaste: "",
  residenceType: "",
  state: "",
  district: "",
  education: "",
  employedType: "",
  profession: "",
  minIncome: "",
  maxIncome: "",
  verificationStatus: "",
  hasPhotos: "",
  hasAadhaar: "",
  createdFrom: "",
  createdTo: "",
  lastLoginFrom: "",
  lastLoginTo: "",
};

const Field = ({ label, children }) => (
  <label className="block">
    <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
    {children}
  </label>
);

const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

const TextInput = ({ label, name, value, onChange, type = "text", placeholder = "" }) => (
  <Field label={label}>
    <input
      className={inputClass}
      name={name}
      value={value}
      onChange={onChange}
      type={type}
      placeholder={placeholder}
    />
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

const Section = ({ title, children }) => (
  <section className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-700">{title}</h3>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
  </section>
);

const UserDirectoryExportModal = ({
  open,
  onClose,
  onExport,
  exporting,
  quickFilters = {},
  search = "",
  religions = [],
  castes = [],
  educationOptions = [],
  professionOptions = [],
}) => {
  const [filters, setFilters] = useState({
    ...initialExportFilters,
    ...quickFilters,
    search,
  });

  const selectedCaste = useMemo(
    () => castes.find((caste) => String(caste._id) === String(filters.caste)),
    [castes, filters.caste],
  );

  const casteOptions = useMemo(() => {
    const visibleCastes = filters.religion
      ? castes.filter((caste) => caste.religion === filters.religion)
      : castes;

    return visibleCastes.map((caste) => ({
      label: caste.casteName,
      value: caste._id,
    }));
  }, [castes, filters.religion]);

  const subCasteOptions = useMemo(
    () => (selectedCaste?.subCastes || []).map((subCaste) => ({ label: subCaste, value: subCaste })),
    [selectedCaste],
  );

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name === "religion" ? { caste: "", subCaste: "" } : {}),
      ...(name === "caste" ? { subCaste: "" } : {}),
    }));
  };

  const handleReset = () => {
    setFilters(initialExportFilters);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-2 sm:p-4" onMouseDown={onClose}>
      <section
        className="flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Export Users</h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">Detailed filters apply to the full export, not just this page.</p>
          </div>
          <button type="button" className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose}>
            <FiX size={20} />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-white px-3 py-3 sm:px-5">
          <Section title="Account">
            <TextInput label="Search" name="search" value={filters.search} onChange={handleChange} placeholder="Name, mobile, email" />
            <SelectInput label="Status" name="status" value={filters.status} onChange={handleChange} options={toOptions(STATUS_OPTIONS)} />
            <SelectInput label="Onboarding Step" name="onboardingStep" value={filters.onboardingStep} onChange={handleChange} options={toOptions(ONBOARDING_OPTIONS)} />
            <SelectInput label="Created Source" name="createdSource" value={filters.createdSource} onChange={handleChange} options={toOptions(["SELF", "RM"])} />
            <SelectInput label="Mobile Verified" name="isMobileVerified" value={filters.isMobileVerified} onChange={handleChange} options={YES_NO_OPTIONS} />
            <SelectInput label="Has Photos" name="hasPhotos" value={filters.hasPhotos} onChange={handleChange} options={YES_NO_OPTIONS} />
          </Section>

          <Section title="Profile">
            <SelectInput label="Gender" name="gender" value={filters.gender} onChange={handleChange} options={toOptions(GENDER_OPTIONS)} />
            <TextInput label="Min Age" name="minAge" value={filters.minAge} onChange={handleChange} type="number" />
            <TextInput label="Max Age" name="maxAge" value={filters.maxAge} onChange={handleChange} type="number" />
            <SelectInput label="Profile For" name="profileFor" value={filters.profileFor} onChange={handleChange} options={toOptions(PROFILE_FOR_OPTIONS)} />
            <SelectInput label="Marital Status" name="maritalStatus" value={filters.maritalStatus} onChange={handleChange} options={toOptions(MARITAL_OPTIONS)} />
            <SelectInput label="Verification Status" name="verificationStatus" value={filters.verificationStatus} onChange={handleChange} options={toOptions(VERIFICATION_OPTIONS)} />
          </Section>

          <Section title="Community">
            <SelectInput label="Religion" name="religion" value={filters.religion} onChange={handleChange} options={toOptions(religions)} />
            <SelectInput label="Caste" name="caste" value={filters.caste} onChange={handleChange} options={casteOptions} />
            <SelectInput label="Sub Caste" name="subCaste" value={filters.subCaste} onChange={handleChange} options={subCasteOptions} />
          </Section>

          <Section title="Location">
            <SelectInput label="Residence Type" name="residenceType" value={filters.residenceType} onChange={handleChange} options={toOptions(RESIDENCE_OPTIONS)} />
            <TextInput label="State" name="state" value={filters.state} onChange={handleChange} />
            <TextInput label="District" name="district" value={filters.district} onChange={handleChange} />
          </Section>

          <Section title="Education & Work">
            <SelectInput label="Education" name="education" value={filters.education} onChange={handleChange} options={toOptions(educationOptions)} />
            <SelectInput label="Employment Type" name="employedType" value={filters.employedType} onChange={handleChange} options={toOptions(EMPLOYMENT_OPTIONS)} />
            <SelectInput label="Profession" name="profession" value={filters.profession} onChange={handleChange} options={toOptions(professionOptions)} />
            <TextInput label="Min Income" name="minIncome" value={filters.minIncome} onChange={handleChange} type="number" />
            <TextInput label="Max Income" name="maxIncome" value={filters.maxIncome} onChange={handleChange} type="number" />
          </Section>

          <Section title="Dates & Documents">
            <SelectInput label="Has Aadhaar" name="hasAadhaar" value={filters.hasAadhaar} onChange={handleChange} options={YES_NO_OPTIONS} />
            <TextInput label="Created From" name="createdFrom" value={filters.createdFrom} onChange={handleChange} type="date" />
            <TextInput label="Created To" name="createdTo" value={filters.createdTo} onChange={handleChange} type="date" />
            <TextInput label="Last Active From" name="lastLoginFrom" value={filters.lastLoginFrom} onChange={handleChange} type="date" />
            <TextInput label="Last Active To" name="lastLoginTo" value={filters.lastLoginTo} onChange={handleChange} type="date" />
          </Section>
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <Button type="button" variant="secondary" onClick={handleReset} className="h-9 rounded-md px-3 text-xs">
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

export default UserDirectoryExportModal;
