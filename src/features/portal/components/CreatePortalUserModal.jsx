import { useEffect, useRef, useState } from "react";

import Modal from "../../../components/ui/Modal";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import FileUploadField from "../../userDIrectry/components/FileUploadField";
import { FiEye, FiEyeOff } from "react-icons/fi";

const initialState = {
  name: "",
  email: "",
  phone: "",
  role: "RELATIONSHIP_MANAGER",
  password: "",
};

const initialDocuments = {
  aadhaarCard: null,
  panCard: null,
  salarySlip: null,
  educationCertificate: null,
  relievingLetter: null,
};

const documentFields = [
  { key: "aadhaarCard", label: "Aadhaar Card" },
  { key: "panCard", label: "PAN Card" },
  { key: "salarySlip", label: "Salary Slip" },
  { key: "educationCertificate", label: "Education Certificate" },
  { key: "relievingLetter", label: "Last Company Relieving Letter" },
];

const staffRoleOptions = [
  { label: "Relationship Manager", value: "RELATIONSHIP_MANAGER" },
  { label: "Business Development Manager (BDM)", value: "SALES_CONSULTANT" },
  { label: "Business Associate", value: "BUSINESS_ASSOCIATE" },
];

const getInitialFormData = (editUser) => {
  if (!editUser) return initialState;

  return {
    name: editUser.name || "",
    email: editUser.email || "",
    phone: editUser.phone || "",
    role: editUser.role || "RELATIONSHIP_MANAGER",
    password: "",
  };
};

const CreatePortalUserModal = ({
  open,
  onClose,
  onSubmit,
  editUser = null,
  loading = false,
  error = "",
}) => {
  const isEditMode = Boolean(editUser);
  // A Business Associate can't be switched to/from another role (different
  // ID series and reporting line), so lock the choice when editing.
  const isEditingAssociate = editUser?.role === "BUSINESS_ASSOCIATE";
  const roleOptions = isEditingAssociate
    ? staffRoleOptions.filter((option) => option.value === "BUSINESS_ASSOCIATE")
    : editUser
      ? [
          ...(editUser.role === "ADMIN" ? [{ label: "Admin", value: "ADMIN" }] : []),
          ...staffRoleOptions.filter((option) => option.value !== "BUSINESS_ASSOCIATE"),
        ]
      : staffRoleOptions;

    const [formData, setFormData] = useState(() => getInitialFormData(editUser));
  const [documents, setDocuments] = useState(initialDocuments);
  const [showPassword, setShowPassword] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const contentRef = useRef(null);
  useEffect(() => {
    if (error) {
      contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [error]);

  const handleDocumentChange = (key, file) => {
    setDocuments((prev) => ({ ...prev, [key]: file }));
  };

  const phoneError =
    phoneTouched && formData.phone && !/^\d{10}$/.test(formData.phone)
      ? "Phone number must be exactly 10 digits"
      : "";

  const handleClose = () => {
    setShowPassword(false);
    setDocuments(initialDocuments);
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

    const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = { ...formData, documents };

    if (isEditMode && !payload.password) {
      delete payload.password;
    }



       if (!/^\d{10}$/.test(payload.phone || "")) {
      setPhoneTouched(true);
      return;
    }

    try {
      await onSubmit(payload, editUser?._id);
      setFormData(initialState);
      setDocuments(initialDocuments);
      handleClose();
    } catch {
      // Error message is shown inline via the `error` prop; keep the modal open.
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      closeOnBackdropClick={false}
      contentRef={contentRef}
    >
      <div>
        <h2 className="text-xl font-semibold">
          {isEditMode
            ? "Edit Portal User"
            : "Add Portal User"}
        </h2>

                <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? "Update portal user account details."
            : "Create a Relationship Manager or Business Development Manager (BDM) account."}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" autoComplete="off">
            {/* Dummy hidden fields to absorb Chrome's autofill before it reaches real inputs */}
            <input type="text" name="fake-username" autoComplete="username" style={{ display: "none" }} />
            <input type="password" name="fake-password" autoComplete="new-password" style={{ display: "none" }} />

                        <Input
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="off"
              required
            />

                    <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="off"
            required
          />

                    <Input
            label="Phone"
            name="phone"
            value={formData.phone}
            onChange={(event) => {
              const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 10);
              setFormData((prev) => ({ ...prev, phone: digitsOnly }));
            }}
            onBlur={() => setPhoneTouched(true)}
            inputMode="numeric"
            maxLength={10}
            error={phoneError}
            required
          />

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              Role
            </span>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-red-500"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {isEditingAssociate ? (
              <span className="mt-1 block text-xs text-gray-500">
                A Business Associate's role can't be changed. Create a new account for a different role.
              </span>
            ) : formData.role === "BUSINESS_ASSOCIATE" ? (
              <span className="mt-1 block text-xs text-gray-500">
                Business Associates get an ID starting with SKA and can only create profiles.
              </span>
            ) : null}
          </label>

          {!isEditMode && (
            <div className="space-y-2">
              <label htmlFor="portal-user-password" className="text-sm font-medium">
                Password
              </label>

              <div className="relative">
                                <input
                  id="portal-user-password"
                  className="w-full rounded-lg border px-4 py-3 pr-12 outline-none focus:border-red-500"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 transition hover:text-red-500 focus:outline-none"
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>
          )}

          <div className="border-t pt-4">
            <p className="mb-3 text-sm font-semibold text-gray-800">Documents</p>
            <div className="space-y-4">
              {documentFields.map(({ key, label }) => (
                <FileUploadField
                  key={key}
                  label={label}
                  accept=".jpg,.jpeg,.png,.pdf"
                  maxSizeMB={5}
                  onChange={(file) => handleDocumentChange(key, file)}
                />
              ))}
            </div>
            {isEditMode && (
              <p className="mt-2 text-xs text-gray-400">
                Leave a document blank to keep the existing uploaded file.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isEditMode
                  ? "Update User"
                  : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default CreatePortalUserModal;
